import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { SAMPLE_FREEFORM_PROMPTS } from '../data/impactPhrases';
import { TEMPLATE_META, TemplateId } from '../types/resume';

interface AiStructurePanelProps {
  sourceText: string;
  onSourceTextChange: (val: string) => void;
  currentTemplate: TemplateId;
  onStructure: (params: {
    sourceText: string;
    targetRole: string;
    autoSelectTemplate: boolean;
  }) => Promise<{ recommendedTemplate: TemplateId; templateReason: string } | null>;
  isStructuring: boolean;
  error: string | null;
}

export function AiStructurePanel({
  sourceText,
  onSourceTextChange,
  currentTemplate,
  onStructure,
  isStructuring,
  error,
}: AiStructurePanelProps) {
  const [targetRole, setTargetRole] = useState('');
  const [autoSelectTemplate, setAutoSelectTemplate] = useState(true);
  const [lastResult, setLastResult] = useState<{
    template: TemplateId;
    reason: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLastResult(null);
    const result = await onStructure({
      sourceText,
      targetRole,
      autoSelectTemplate,
    });
    if (result) {
      setLastResult({
        template: result.recommendedTemplate,
        reason: result.templateReason,
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-[17px] font-semibold text-slate-900 tracking-tight">
          Estruturar texto livre com IA
        </h2>
        <p className="text-[13px] text-slate-600 mt-1.5 leading-relaxed">
          Cole seu histórico, anotações soltas ou resumo do LinkedIn. O sistema organiza seções,
          fortalece a escrita e aplica automaticamente ao modelo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ai-source-text" className="text-xs font-medium text-slate-700">
              Seu texto ou trajetória profissional
            </label>
            <span className="text-[11px] text-slate-400 font-mono-tabular">
              {sourceText.length.toLocaleString('pt-BR')} / 14.000
            </span>
          </div>
          <textarea
            id="ai-source-text"
            rows={10}
            value={sourceText}
            onChange={(e) => onSourceTextChange(e.target.value)}
            placeholder="Ex: Sou Ana Souza, designer de produto há 5 anos em São Paulo. Trabalhei na Empresa X liderando o app mobile onde aumentamos a retenção em 20%... Formada em Design pela UFRJ, inglês fluente..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[13px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100 resize-y"
          />
        </div>

        <div>
          <label htmlFor="ai-target-role" className="block text-xs font-medium text-slate-700 mb-1.5">
            Cargo ou vaga-alvo (opcional)
          </label>
          <input
            id="ai-target-role"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Ex: Gerente de Produto Sênior, Desenvolvedor Full-Stack..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoSelectTemplate}
            onChange={(e) => setAutoSelectTemplate(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1d4ed8] focus:ring-[#1d4ed8]"
          />
          <div className="min-w-0">
            <span className="block text-[13px] font-medium text-slate-900">
              Escolher o modelo automaticamente
            </span>
            <span className="block text-[12px] text-slate-500 mt-0.5 leading-snug">
              {autoSelectTemplate
                ? 'A IA avalia sua área e senioridade para aplicar o layout mais adequado.'
                : `Manter o modelo atual: ${TEMPLATE_META[currentTemplate].name}.`}
            </span>
          </div>
        </label>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-lg border border-red-200 bg-red-50 text-[12.5px] text-red-800 leading-relaxed"
          >
            {error}
          </div>
        )}

        {lastResult && !isStructuring && (
          <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/70 text-[12.5px] text-emerald-950 space-y-1">
            <div className="flex items-center gap-1.5 font-medium text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Currículo estruturado em {TEMPLATE_META[lastResult.template].name}</span>
            </div>
            {lastResult.reason && (
              <p className="text-emerald-900/80 leading-relaxed">{lastResult.reason}</p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isStructuring || sourceText.trim().length < 15}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13.5px] font-medium transition-colors whitespace-nowrap"
        >
          {isStructuring ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Estruturando conteúdo no modelo...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              Estruturar currículo com IA
            </>
          )}
        </button>
      </form>

      <div className="pt-4 border-t border-slate-200 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <Sparkles className="w-3.5 h-3.5 text-slate-400" />
          <span>Testar com um texto de exemplo</span>
        </div>
        <div className="space-y-1.5">
          {SAMPLE_FREEFORM_PROMPTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                onSourceTextChange(sample.text);
                setTargetRole(sample.targetRole);
              }}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-slate-800 truncate">
                  {sample.label}
                </div>
                <div className="text-[11.5px] text-slate-500 truncate">{sample.targetRole}</div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
