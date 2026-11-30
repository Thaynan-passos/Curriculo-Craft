import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Chave da API Gemini inválida ou sem permissão. Verifique em Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Limite temporário da API Gemini atingido. Tente novamente em instantes.',
    };
  }
  if (raw.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'Serviço de IA indisponível: chave GEMINI_API_KEY ausente no ambiente.',
    };
  }
  return {
    status: 500,
    message: 'Não foi possível processar o texto com a IA agora. Tente novamente.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Structure freeform text into a complete resume JSON + recommended template
  app.post('/api/ai/structure', async (req, res) => {
    try {
      const { sourceText, targetRole, preferredTemplate, autoSelectTemplate } = req.body ?? {};
      if (typeof sourceText !== 'string' || sourceText.trim().length < 15) {
        return res.status(400).json({
          error: 'Informe um texto com pelo menos 15 caracteres descrevendo sua experiência ou perfil.',
        });
      }

      const trimmedText = sourceText.trim().slice(0, 14000);
      const safeTargetRole = typeof targetRole === 'string' ? targetRole.trim().slice(0, 120) : '';
      const safePreferred =
        typeof preferredTemplate === 'string' &&
        ['classic', 'modern', 'ats', 'creative'].includes(preferredTemplate)
          ? preferredTemplate
          : 'modern';

      const ai = getGeminiClient();

      const prompt = [
        `Texto enviado pelo usuário:`,
        `"""`,
        trimmedText,
        `"""`,
        safeTargetRole ? `Cargo ou vaga-alvo desejada: ${safeTargetRole}` : '',
        autoSelectTemplate
          ? `Escolha automaticamente o melhor modelo entre "classic" (corporativo/executivo/jurídico/finanças), "modern" (tecnologia/gestão/negócios/geral), "ats" (processos seletivos rigorosos/engenharia/operações/vagas corporativas grandes) e "creative" (design/marketing/produto criativo/comunicação).`
          : `O usuário selecionou o modelo "${safePreferred}", mas ainda indique no campo recommendedTemplate o valor "${safePreferred}" e explique em 1 frase curta por que o conteúdo foi adaptado a ele.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Você é um especialista sênior em redação de currículos, recrutamento executivo e otimização ATS em português do Brasil.
Transforme o texto livre fornecido pelo usuário em um currículo completo, estruturado, claro e altamente persuasivo em português.
Regras obrigatórias:
- Nunca invente empresas, diplomas ou métricas falsas que contradigam o texto; se o usuário der fatos gerais, fortaleça a redação com verbos de ação de alto impacto ("Liderou", "Estruturou", "Reduziu", "Implementou", "Orquestrou") e destaque resultados reais mencionados.
- Se algum dado de contato não estiver no texto, devolva string vazia "" nesse campo (não invente e-mails nem telefones falsos).
- Escreva um resumo profissional conciso de 3 a 4 linhas focado em valor entregue e senioridade.
- Em cada experiência, gere de 2 a 4 tópicos (bullets) objetivos, iniciados por verbos de ação no passado (ou presente se cargo atual).
- Extraia competências relevantes em lista enxuta (6 a 14 itens).
- Preencha projetos, idiomas e certificações apenas se mencionados ou claramente implícitos no texto; caso contrário devolva lista vazia [].
- Responda estritamente no schema JSON especificado.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: 'Título curto para identificar o currículo (ex: "Currículo — Gerente de Produto").',
                },
                recommendedTemplate: {
                  type: Type.STRING,
                  enum: ['classic', 'modern', 'ats', 'creative'],
                  description: 'Modelo mais indicado para este perfil.',
                },
                templateReason: {
                  type: Type.STRING,
                  description: 'Justificativa breve em 1 frase em português para a escolha/adaptação do modelo.',
                },
                personal: {
                  type: Type.OBJECT,
                  properties: {
                    fullName: { type: Type.STRING },
                    role: { type: Type.STRING },
                    email: { type: Type.STRING },
                    phone: { type: Type.STRING },
                    location: { type: Type.STRING },
                    website: { type: Type.STRING },
                    linkedin: { type: Type.STRING },
                  },
                  required: ['fullName', 'role', 'email', 'phone', 'location', 'website', 'linkedin'],
                },
                summary: { type: Type.STRING },
                experiences: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      role: { type: Type.STRING },
                      company: { type: Type.STRING },
                      location: { type: Type.STRING },
                      period: { type: Type.STRING },
                      bullets: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ['role', 'company', 'location', 'period', 'bullets'],
                  },
                },
                education: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      degree: { type: Type.STRING },
                      institution: { type: Type.STRING },
                      period: { type: Type.STRING },
                      details: { type: Type.STRING },
                    },
                    required: ['degree', 'institution', 'period', 'details'],
                  },
                },
                skills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                projects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      description: { type: Type.STRING },
                      link: { type: Type.STRING },
                    },
                    required: ['name', 'description', 'link'],
                  },
                },
                languages: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      level: { type: Type.STRING },
                    },
                    required: ['name', 'level'],
                  },
                },
                certifications: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      issuer: { type: Type.STRING },
                      year: { type: Type.STRING },
                    },
                    required: ['name', 'issuer', 'year'],
                  },
                },
              },
              required: [
                'title',
                'recommendedTemplate',
                'templateReason',
                'personal',
                'summary',
                'experiences',
                'education',
                'skills',
                'projects',
                'languages',
                'certifications',
              ],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'A IA retornou uma resposta vazia. Tente novamente.' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({ data: parsed });
    } catch (err) {
      console.error('Error in /api/ai/structure:', err);
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 2. Generate tailored impact phrases for a role/area
  app.post('/api/ai/phrases', async (req, res) => {
    try {
      const { role, area, context } = req.body ?? {};
      const safeRole = typeof role === 'string' ? role.trim().slice(0, 120) : '';
      const safeArea = typeof area === 'string' ? area.trim().slice(0, 80) : '';
      const safeContext = typeof context === 'string' ? context.trim().slice(0, 600) : '';

      if (!safeRole && !safeArea && !safeContext) {
        return res.status(400).json({
          error: 'Informe ao menos o cargo, área ou contexto para gerar frases de impacto.',
        });
      }

      const ai = getGeminiClient();
      const prompt = [
        safeRole ? `Cargo: ${safeRole}` : '',
        safeArea ? `Área de atuação: ${safeArea}` : '',
        safeContext ? `Contexto ou atividade atual: ${safeContext}` : '',
        `Gere exatamente 5 frases de impacto em português prontas para uso em currículo (com placeholders claros como "[X%]" ou "[N]" apenas onde o candidato deve completar seus números reais).`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Você é um estrategista de carreira especialista em currículos de alto impacto em português do Brasil.
Crie frases objetivas, naturais (sem clichês vazios como "proativo e dinâmico"), começando com verbos de ação fortes e estruturadas no formato Ação + Contexto + Resultado mensurável.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                phrases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: {
                        type: Type.STRING,
                        description: 'Frase de impacto pronta para inserir no currículo.',
                      },
                      category: {
                        type: Type.STRING,
                        description: 'Foco principal (ex: Liderança, Resultado, Eficiência, Estratégia).',
                      },
                      usage: {
                        type: Type.STRING,
                        enum: ['summary', 'bullet'],
                        description: 'Se combina melhor com o resumo profissional ou tópico de experiência.',
                      },
                    },
                    required: ['text', 'category', 'usage'],
                  },
                },
              },
              required: ['phrases'],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText || '{"phrases":[]}');
      return res.json({ phrases: Array.isArray(parsed.phrases) ? parsed.phrases : [] });
    } catch (err) {
      console.error('Error in /api/ai/phrases:', err);
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 3. Enhance bullets for a specific work experience
  app.post('/api/ai/enhance', async (req, res) => {
    try {
      const { role, company, bullets, targetRole } = req.body ?? {};
      const safeBullets = Array.isArray(bullets)
        ? bullets.filter((b): b is string => typeof b === 'string' && b.trim().length > 0).slice(0, 8)
        : [];

      if (safeBullets.length === 0) {
        return res.status(400).json({
          error: 'Adicione pelo menos um tópico na experiência para otimizar com IA.',
        });
      }

      const ai = getGeminiClient();
      const prompt = [
        `Cargo: ${typeof role === 'string' ? role.slice(0, 120) : ''}`,
        `Empresa: ${typeof company === 'string' ? company.slice(0, 120) : ''}`,
        targetRole ? `Cargo-alvo do currículo: ${String(targetRole).slice(0, 120)}` : '',
        `Tópicos atuais:`,
        ...safeBullets.map((b, i) => `${i + 1}. ${b.slice(0, 400)}`),
        `Reescreva esses tópicos deixando-os mais claros, concisos e orientados a impacto/resultados em português, sem inventar números falsos.`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Você é um editor sênior de currículos em português do Brasil. Reescreva cada tópico preservando os fatos reais informados, usando verbos de ação precisos e escrita limpa voltada a recrutadores e sistemas ATS.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                enhancedBullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['enhancedBullets'],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText || '{"enhancedBullets":[]}');
      return res.json({
        enhancedBullets: Array.isArray(parsed.enhancedBullets) ? parsed.enhancedBullets : safeBullets,
      });
    } catch (err) {
      console.error('Error in /api/ai/enhance:', err);
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioCV server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
