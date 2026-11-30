import {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ImpactPhrase,
  LanguageItem,
  PersonalInfo,
  ProjectItem,
  TemplateId,
  generateSafeId,
} from '../types/resume';

export interface StructuredAiResult {
  title: string;
  recommendedTemplate: TemplateId;
  templateReason: string;
  personal: Omit<PersonalInfo, 'photoUrl'>;
  summary: string;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  languages: LanguageItem[];
  certifications: CertificationItem[];
}

export async function structureFreeformText(params: {
  sourceText: string;
  targetRole: string;
  preferredTemplate: TemplateId;
  autoSelectTemplate: boolean;
}): Promise<StructuredAiResult> {
  const response = await fetch('/api/ai/structure', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Erro ao estruturar texto com inteligência artificial.');
  }

  const data = payload.data;
  if (!data || typeof data !== 'object') {
    throw new Error('Resposta inválida recebida do servidor de IA.');
  }

  return {
    title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Currículo Profissional',
    recommendedTemplate: ['classic', 'modern', 'ats', 'creative'].includes(data.recommendedTemplate)
      ? data.recommendedTemplate
      : params.preferredTemplate,
    templateReason: typeof data.templateReason === 'string' ? data.templateReason : '',
    personal: {
      fullName: String(data.personal?.fullName ?? ''),
      role: String(data.personal?.role ?? ''),
      email: String(data.personal?.email ?? ''),
      phone: String(data.personal?.phone ?? ''),
      location: String(data.personal?.location ?? ''),
      website: String(data.personal?.website ?? ''),
      linkedin: String(data.personal?.linkedin ?? ''),
    },
    summary: String(data.summary ?? ''),
    experiences: Array.isArray(data.experiences)
      ? data.experiences.map((exp: Record<string, unknown>) => ({
          id: generateSafeId('exp'),
          role: String(exp.role ?? ''),
          company: String(exp.company ?? ''),
          location: String(exp.location ?? ''),
          period: String(exp.period ?? ''),
          bullets: Array.isArray(exp.bullets)
            ? exp.bullets.map((b) => String(b)).filter(Boolean)
            : [],
        }))
      : [],
    education: Array.isArray(data.education)
      ? data.education.map((ed: Record<string, unknown>) => ({
          id: generateSafeId('edu'),
          degree: String(ed.degree ?? ''),
          institution: String(ed.institution ?? ''),
          period: String(ed.period ?? ''),
          details: String(ed.details ?? ''),
        }))
      : [],
    skills: Array.isArray(data.skills)
      ? data.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [],
    projects: Array.isArray(data.projects)
      ? data.projects.map((p: Record<string, unknown>) => ({
          id: generateSafeId('prj'),
          name: String(p.name ?? ''),
          description: String(p.description ?? ''),
          link: String(p.link ?? ''),
        }))
      : [],
    languages: Array.isArray(data.languages)
      ? data.languages.map((l: Record<string, unknown>) => ({
          id: generateSafeId('lng'),
          name: String(l.name ?? ''),
          level: String(l.level ?? ''),
        }))
      : [],
    certifications: Array.isArray(data.certifications)
      ? data.certifications.map((c: Record<string, unknown>) => ({
          id: generateSafeId('crt'),
          name: String(c.name ?? ''),
          issuer: String(c.issuer ?? ''),
          year: String(c.year ?? ''),
        }))
      : [],
  };
}

export async function generateImpactPhrases(params: {
  role: string;
  area: string;
  context: string;
}): Promise<ImpactPhrase[]> {
  const response = await fetch('/api/ai/phrases', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Erro ao gerar frases de impacto.');
  }

  const list = Array.isArray(payload.phrases) ? payload.phrases : [];
  return list.map((item: Record<string, unknown>) => ({
    id: generateSafeId('ai_ph'),
    text: String(item.text ?? ''),
    category: String(item.category ?? 'Personalizada'),
    usage: item.usage === 'summary' ? 'summary' : 'bullet',
  }));
}

export async function enhanceExperienceBullets(params: {
  role: string;
  company: string;
  bullets: string[];
  targetRole: string;
}): Promise<string[]> {
  const response = await fetch('/api/ai/enhance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Erro ao otimizar experiência com IA.');
  }

  return Array.isArray(payload.enhancedBullets)
    ? payload.enhancedBullets.map((b: unknown) => String(b)).filter(Boolean)
    : params.bullets;
}
