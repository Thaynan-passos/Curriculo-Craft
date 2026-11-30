import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react';
import { compressProfileImage } from '../lib/pdfExport';
import {
  ACCENT_PRESETS,
  FONT_PAIRINGS,
  FontPairingId,
  ResumeDocument,
  SECTION_LABELS,
  SectionKey,
  TEMPLATE_META,
  TemplateId,
} from '../types/resume';

interface StylePanelProps {
  resume: ResumeDocument;
  onChange: (updater: (prev: ResumeDocument) => ResumeDocument) => void;
  onNotify: (msg: string) => void;
}

function TemplateMiniPreview({ id, accent }: { id: TemplateId; accent: string }) {
  if (id === 'classic') {
    return (
      <div className="w-12 h-16 rounded border border-slate-200 bg-white p-1.5 flex flex-col gap-1 shrink-0">
        <div className="h-1.5 w-7 rounded-sm" style={{ backgroundColor: accent }} />
        <div className="h-0.5 w-full bg-slate-200" />
        <div className="h-1 w-9 bg-slate-200 rounded-sm mt-0.5" />
        <div className="h-1 w-full bg-slate-100 rounded-sm" />
        <div className="h-1 w-8 bg-slate-100 rounded-sm" />
        <div className="h-1 w-6 bg-slate-200 rounded-sm mt-1" />
        <div className="h-1 w-full bg-slate-100 rounded-sm" />
      </div>
    );
  }
  if (id === 'modern') {
    return (
      <div className="w-12 h-16 rounded border border-slate-200 bg-white overflow-hidden grid grid-cols-[16px_1fr] shrink-0">
        <div className="bg-slate-100 border-r border-slate-200 p-1 flex flex-col gap-1">
          <div className="w-2.5 h-2.5 rounded-sm bg-slate-300 mx-auto" />
          <div className="h-0.5 w-full bg-slate-300 mt-1" />
          <div className="h-0.5 w-full bg-slate-200" />
          <div className="h-0.5 w-2/3 bg-slate-200" />
        </div>
        <div className="p-1.5 flex flex-col gap-1">
          <div className="h-1.5 w-6 rounded-sm" style={{ backgroundColor: accent }} />
          <div className="h-0.5 w-full bg-slate-200" />
          <div className="h-1 w-full bg-slate-100 rounded-sm mt-0.5" />
          <div className="h-1 w-4/5 bg-slate-100 rounded-sm" />
          <div className="h-1 w-full bg-slate-100 rounded-sm mt-0.5" />
        </div>
      </div>
    );
  }
  if (id === 'ats') {
    return (
      <div className="w-12 h-16 rounded border border-slate-200 bg-white p-1.5 flex flex-col gap-1 shrink-0">
        <div className="h-1.5 w-8 bg-slate-800 rounded-sm" />
        <div className="h-0.5 w-full bg-slate-800 mt-0.5" />
        <div className="h-1 w-full bg-slate-200 rounded-sm" />
        <div className="h-1 w-5/6 bg-slate-100 rounded-sm" />
        <div className="h-0.5 w-full bg-slate-700 mt-1" />
        <div className="h-1 w-full bg-slate-200 rounded-sm" />
        <div className="h-1 w-4/5 bg-slate-100 rounded-sm" />
      </div>
    );
  }
  // creative
  return (
    <div className="w-12 h-16 rounded border border-slate-200 bg-white overflow-hidden flex flex-col shrink-0">
      <div className="h-5 p-1 flex items-center justify-between" style={{ backgroundColor: accent }}>
        <div className="space-y-0.5">
          <div className="h-1 w-5 bg-white/90 rounded-sm" />
          <div className="h-0.5 w-4 bg-white/60 rounded-sm" />
        </div>
        <div className="w-2.5 h-2.5 rounded-sm bg-white/40" />
      </div>
      <div className="grid grid-cols-[1fr_14px] gap-1 p-1.5 flex-1">
        <div className="space-y-1">
          <div className="h-1 w-full bg-slate-200 rounded-sm" />
          <div className="h-1 w-4/5 bg-slate-100 rounded-sm" />
          <div className="h-1 w-full bg-slate-100 rounded-sm" />
        </div>
        <div className="border-l border-slate-200 pl-1 space-y-1">
          <div className="h-0.5 w-full bg-slate-300" />
          <div className="h-0.5 w-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function StylePanel({ resume, onChange, onNotify }: StylePanelProps) {
  const { style, personal } = resume;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const setTemplate = (template: TemplateId) => {
    onChange((prev) => ({ ...prev, style: { ...prev.style, template } }));
  };

  const setAccentColor = (accentColor: string) => {
    onChange((prev) => ({ ...prev, style: { ...prev.style, accentColor } }));
  };

  const setFontPairing = (fontPairing: FontPairingId) => {
    onChange((prev) => ({ ...prev, style: { ...prev.style, fontPairing } }));
  };

  const toggleShowPhoto = () => {
    onChange((prev) => ({
      ...prev,
      style: { ...prev.style, showPhoto: !prev.style.showPhoto },
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Selecione um arquivo de imagem (JPG, PNG ou WebP).');
      return;
    }
    setUploadingPhoto(true);
    try {
      const compressed = await compressProfileImage(file);
      onChange((prev) => ({
        ...prev,
        personal: { ...prev.personal, photoUrl: compressed },
        style: { ...prev.style, showPhoto: true },
      }));
      onNotify('Foto de perfil atualizada e otimizada.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Erro ao processar a foto.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removePhoto = () => {
    onChange((prev) => ({
      ...prev,
      personal: { ...prev.personal, photoUrl: '' },
      style: { ...prev.style, showPhoto: false },
    }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= style.sectionOrder.length) return;
    onChange((prev) => {
      const nextOrder = [...prev.style.sectionOrder];
      const [moved] = nextOrder.splice(index, 1);
      nextOrder.splice(target, 0, moved);
      return { ...prev, style: { ...prev.style, sectionOrder: nextOrder } };
    });
  };

  const toggleSectionVisibility = (key: SectionKey) => {
    onChange((prev) => {
      const hidden = prev.style.hiddenSections.includes(key)
        ? prev.style.hiddenSections.filter((s) => s !== key)
        : [...prev.style.hiddenSections, key];
      return { ...prev, style: { ...prev.style, hiddenSections: hidden } };
    });
  };

  const templateIds: TemplateId[] = ['classic', 'modern', 'ats', 'creative'];
  const fontIds: FontPairingId[] = ['editorial', 'modern', 'ats', 'author'];

  return (
    <div className="p-6 space-y-7">
      {/* 1. Templates */}
      <section className="space-y-3">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">Modelos prontos</h2>
          <p className="text-[12.5px] text-slate-500 mt-0.5">
            Alterne entre layouts preservando todo o conteúdo editado.
          </p>
        </div>

        <div className="space-y-2">
          {templateIds.map((id) => {
            const meta = TEMPLATE_META[id];
            const active = style.template === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTemplate(id)}
                className={`w-full flex items-center gap-3.5 p-3 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[#1d4ed8] bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <TemplateMiniPreview id={id} accent={style.accentColor} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-slate-900">{meta.name}</span>
                    {active && <Check className="w-4 h-4 text-[#1d4ed8] shrink-0" />}
                  </div>
                  <p className="text-[12px] text-slate-600 mt-0.5 leading-snug">{meta.subtitle}</p>
                  <p className="text-[11px] text-slate-400 mt-1 truncate">{meta.idealFor}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Accent color */}
      <section className="space-y-3 pt-5 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-slate-900">Cor de destaque</h3>
          <span className="text-[11.5px] text-slate-500 font-mono-tabular uppercase">
            {style.accentColor}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {ACCENT_PRESETS.map((preset) => {
            const active = style.accentColor.toLowerCase() === preset.hex.toLowerCase();
            return (
              <button
                key={preset.hex}
                type="button"
                title={preset.name}
                aria-label={`Cor ${preset.name}`}
                onClick={() => setAccentColor(preset.hex)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-transform ${
                  active ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: preset.hex }}
              >
                {active && <Check className="w-3.5 h-3.5 text-white" />}
              </button>
            );
          })}

          <label
            title="Escolher cor personalizada"
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <input
              type="color"
              value={style.accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-4 h-4 border-0 bg-transparent p-0 cursor-pointer"
            />
            <span>Personalizar</span>
          </label>
        </div>
      </section>

      {/* 3. Font pairing */}
      <section className="space-y-3 pt-5 border-t border-slate-200">
        <h3 className="text-[14px] font-semibold text-slate-900">Tipografia</h3>
        <div className="grid grid-cols-1 gap-2">
          {fontIds.map((id) => {
            const f = FONT_PAIRINGS[id];
            const active = style.fontPairing === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFontPairing(id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[#1d4ed8] bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className="text-[13.5px] font-semibold text-slate-900"
                    style={{ fontFamily: f.headingFont }}
                  >
                    {f.label}
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-0.5">{f.description}</div>
                </div>
                {active && <Check className="w-4 h-4 text-[#1d4ed8] shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Optional Profile Photo & Links */}
      <section className="space-y-3 pt-5 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-slate-900">Foto de perfil (opcional)</h3>
          <button
            type="button"
            onClick={toggleShowPhoto}
            className={`px-2.5 py-1 rounded-md text-[12px] font-medium border transition-colors whitespace-nowrap ${
              style.showPhoto
                ? 'border-[#1d4ed8] bg-blue-50 text-[#1d4ed8]'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
            }`}
          >
            {style.showPhoto ? 'Visível no currículo' : 'Oculta'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingPhoto}
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-[12.5px] font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            {uploadingPhoto ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImagePlus className="w-4 h-4" />
            )}
            {personal.photoUrl ? 'Trocar foto' : 'Enviar foto'}
          </button>
          {personal.photoUrl && (
            <button
              type="button"
              onClick={removePhoto}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12.5px] font-medium text-slate-600 hover:text-red-700 bg-white border border-slate-200 hover:border-red-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remover
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 pt-2">
          <div>
            <label htmlFor="quick-linkedin" className="block text-[11.5px] font-medium text-slate-600 mb-1">
              LinkedIn
            </label>
            <input
              id="quick-linkedin"
              type="text"
              value={personal.linkedin}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, linkedin: e.target.value },
                }))
              }
              placeholder="linkedin.com/in/seu-perfil"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="quick-website" className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Portfólio ou site
            </label>
            <input
              id="quick-website"
              type="text"
              value={personal.website}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  personal: { ...prev.personal, website: e.target.value },
                }))
              }
              placeholder="seusite.com.br"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 5. Section Ordering & Visibility */}
      <section className="space-y-3 pt-5 border-t border-slate-200">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-900">Ordem e seções</h3>
          <p className="text-[12px] text-slate-500 mt-0.5">
            Reorganize a prioridade das seções ou oculte blocos opcionais.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden bg-white">
          {style.sectionOrder.map((key, idx) => {
            const isHidden = style.hiddenSections.includes(key);
            return (
              <div
                key={key}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-[12.5px] ${
                  isHidden ? 'bg-slate-50 text-slate-400' : 'text-slate-800'
                }`}
              >
                <span className="truncate font-medium">{SECTION_LABELS[key]}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    title="Mover para cima"
                    className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === style.sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    title="Mover para baixo"
                    className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSectionVisibility(key)}
                    title={isHidden ? 'Mostrar seção' : 'Ocultar seção'}
                    className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  >
                    {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
