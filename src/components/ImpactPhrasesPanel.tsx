import React, { useMemo, useState } from 'react';
import { Check, Copy, Loader2, Plus, Search, Sparkles } from 'lucide-react';
import { CURATED_IMPACT_PHRASES, PHRASE_CATEGORIES } from '../data/impactPhrases';
import { generateImpactPhrases } from '../services/aiService';
import { ExperienceItem, ImpactPhrase } from '../types/resume';

interface ImpactPhrasesPanelProps {
  currentRole: string;
  experiences: ExperienceItem[];
  onInsertIntoSummary: (phrase: string) => void;
  onInsertIntoExperience: (expId: string, phrase: string) => void;
  onNotify: (msg: string) => void;
}

export function ImpactPhrasesPanel({
  currentRole,
  experiences,
  onInsertIntoSummary,
  onInsertIntoExperience,
  onNotify,
}: ImpactPhrasesPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [targetDestination, setTargetDestination] = useState<string>(
    experiences[0]?.id ? `exp:${experiences[0].id}` : 'summary'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // AI phrase generator state
  const [aiRole, setAiRole] = useState(currentRole || '');
  const [aiContext, setAiContext] = useState('');
  const [aiPhrases, setAiPhrases] = useState<ImpactPhrase[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const effectiveTarget = useMemo(() => {
    if (targetDestination === 'summary') return 'summary';
    const expId = targetDestination.replace('exp:', '');
    if (experiences.some((e) => e.id === expId)) return targetDestination;
    return experiences[0]?.id ? `exp:${experiences[0].id}` : 'summary';
  }, [targetDestination, experiences]);

  const filteredCurated = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURATED_IMPACT_PHRASES.filter((item) => {
      const catMatch = selectedCategory === 'Todas' || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.text.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, searchQuery]);

  const handleInsert = (phrase: ImpactPhrase) => {
    if (effectiveTarget === 'summary') {
      onInsertIntoSummary(phrase.text);
      onNotify('Frase inserida no Resumo Profissional.');
    } else {
      const expId = effectiveTarget.replace('exp:', '');
      onInsertIntoExperience(expId, phrase.text);
      onNotify('Frase adicionada à experiência selecionada.');
    }
  };

  const handleCopy = async (phrase: ImpactPhrase) => {
    try {
      await navigator.clipboard.writeText(phrase.text);
      setCopiedId(phrase.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify('Não foi possível copiar para a área de transferência.');
    }
  };

  const handleGenerateAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setAiError(null);
    try {
      const generated = await generateImpactPhrases({
        role: aiRole || currentRole,
        area: selectedCategory !== 'Todas' ? selectedCategory : '',
        context: aiContext,
      });
      setAiPhrases(generated);
      if (generated.length === 0) {
        setAiError('Nenhuma sugestão foi retornada. Tente detalhar um pouco mais o cargo ou atividade.');
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao gerar sugestões com IA.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-[17px] font-semibold text-slate-900 tracking-tight">
          Frases de impacto
        </h2>
        <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">
          Fortaleça seu currículo com verbos de ação e resultados mensuráveis. Escolha o destino e
          insira com um clique.
        </p>
      </div>

      {/* Destination Selector */}
      <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5">
        <label htmlFor="phrase-destination" className="block text-xs font-medium text-slate-700">
          Inserir frase diretamente em
        </label>
        <select
          id="phrase-destination"
          value={effectiveTarget}
          onChange={(e) => setTargetDestination(e.target.value)}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
        >
          <option value="summary">Resumo Profissional</option>
          {experiences.map((exp) => (
            <option key={exp.id} value={`exp:${exp.id}`}>
              Experiência: {exp.role || 'Cargo'} {exp.company ? `— ${exp.company}` : ''}
            </option>
          ))}
        </select>
      </div>

      {/* AI Contextual Generator */}
      <section className="space-y-3 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-900">
          <Sparkles className="w-4 h-4 text-[#1d4ed8]" />
          <span>Gerar frases sob medida com IA</span>
        </div>

        <form onSubmit={handleGenerateAi} className="space-y-2.5">
          <input
            type="text"
            value={aiRole}
            onChange={(e) => setAiRole(e.target.value)}
            placeholder="Cargo (ex: Analista Financeiro, Tech Lead)"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
          />
          <input
            type="text"
            value={aiContext}
            onChange={(e) => setAiContext(e.target.value)}
            placeholder="O que você fazia? (ex: reduzi atrasos em entregas, liderei equipe)"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
          />
          {aiError && (
            <div role="alert" className="text-[12px] text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
              {aiError}
            </div>
          )}
          <button
            type="submit"
            disabled={isGenerating || (!aiRole.trim() && !aiContext.trim() && !currentRole.trim())}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-[12.5px] font-medium transition-colors whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Gerando sugestões...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Gerar 5 frases para meu perfil
              </>
            )}
          </button>
        </form>

        {aiPhrases.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-[11.5px] font-medium text-slate-500">
              Sugestões geradas pela IA
            </div>
            {aiPhrases.map((phrase) => (
              <div
                key={phrase.id}
                className="p-3 rounded-lg border border-blue-200/80 bg-blue-50/30 space-y-2"
              >
                <div className="text-[11px] text-slate-500">
                  <span>{phrase.category}</span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{phrase.usage === 'summary' ? 'Resumo' : 'Experiência'}</span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-slate-800">{phrase.text}</p>
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleInsert(phrase)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#1d4ed8] hover:text-[#1e40af]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Inserir no currículo
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopy(phrase)}
                    className="inline-flex items-center gap-1 text-[11.5px] text-slate-500 hover:text-slate-900 ml-auto"
                  >
                    {copiedId === phrase.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Copiada
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Curated Library */}
      <section className="space-y-3">
        <h3 className="text-[14px] font-semibold text-slate-900">Catálogo pronto por área</h3>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar verbo ou tema (ex: receita, NPS, CI/CD)..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PHRASE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {filteredCurated.length === 0 ? (
            <p className="text-[12.5px] text-slate-500 py-4 text-center">
              Nenhuma frase encontrada para esse filtro.
            </p>
          ) : (
            filteredCurated.map((phrase) => (
              <div
                key={phrase.id}
                className="p-3.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors space-y-2"
              >
                <div className="text-[11px] text-slate-500">
                  <span>{phrase.category}</span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{phrase.usage === 'summary' ? 'Ideal para resumo' : 'Ideal para experiência'}</span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-slate-800">{phrase.text}</p>
                <div className="flex items-center gap-3 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleInsert(phrase)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1d4ed8] hover:text-[#1e40af]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Inserir
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopy(phrase)}
                    className="inline-flex items-center gap-1 text-[12px] text-slate-500 hover:text-slate-900 ml-auto"
                  >
                    {copiedId === phrase.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Copiada
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
