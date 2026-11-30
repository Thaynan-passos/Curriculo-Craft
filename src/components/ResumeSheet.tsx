import React, { useState } from 'react';
import { Loader2, Plus, Sparkles, Trash2, User } from 'lucide-react';
import {
  FONT_PAIRINGS,
  ResumeDocument,
  SECTION_LABELS,
  SectionKey,
  generateSafeId,
} from '../types/resume';
import { EditableText } from './EditableText';

interface ResumeSheetProps {
  resume: ResumeDocument;
  onChange: (updater: (prev: ResumeDocument) => ResumeDocument) => void;
  onEnhanceExperience: (expId: string) => Promise<void>;
  enhancingExpId: string | null;
  sheetRef: React.RefObject<HTMLDivElement | null>;
}

function AvatarFrame({
  photoUrl,
  fullName,
  sizeClass,
  roundedClass = 'rounded-lg',
  borderColor,
}: {
  photoUrl: string;
  fullName: string;
  sizeClass: string;
  roundedClass?: string;
  borderColor?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (!photoUrl || imgError) {
    const initials = fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? '')
      .join('');
    return (
      <div
        className={`${sizeClass} ${roundedClass} bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-semibold shrink-0 select-none`}
        style={borderColor ? { borderColor } : undefined}
        aria-label={fullName || 'Foto do candidato'}
      >
        {initials ? <span className="text-lg">{initials}</span> : <User className="w-6 h-6" />}
      </div>
    );
  }

  return (
    <img
      src={photoUrl}
      alt={`Retrato de ${fullName || 'candidato'}`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} ${roundedClass} object-cover shrink-0 border border-slate-200`}
      style={borderColor ? { borderColor } : undefined}
    />
  );
}

export function ResumeSheet({
  resume,
  onChange,
  onEnhanceExperience,
  enhancingExpId,
  sheetRef,
}: ResumeSheetProps) {
  const { style, personal } = resume;
  const fonts = FONT_PAIRINGS[style.fontPairing] ?? FONT_PAIRINGS.modern;
  const accent = style.accentColor || '#1D4ED8';
  const hiddenSet = new Set(style.hiddenSections);
  const visibleSections = style.sectionOrder.filter((key) => !hiddenSet.has(key));

  const [newSkillText, setNewSkillText] = useState('');

  const updatePersonal = (field: keyof typeof personal, value: string) => {
    onChange((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const addExperience = () => {
    onChange((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: generateSafeId('exp'),
          role: 'Novo Cargo',
          company: 'Nome da Empresa',
          location: 'Cidade, UF',
          period: '2024 — Atual',
          bullets: ['Descreva um resultado concreto alcançado nesta função.'],
        },
      ],
    }));
  };

  const updateExperience = (
    expId: string,
    field: 'role' | 'company' | 'location' | 'period',
    value: string
  ) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) =>
        item.id === expId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateBullet = (expId: string, idx: number, value: string) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) => {
        if (item.id !== expId) return item;
        const nextBullets = [...item.bullets];
        nextBullets[idx] = value;
        return { ...item, bullets: nextBullets };
      }),
    }));
  };

  const addBullet = (expId: string) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) =>
        item.id === expId
          ? { ...item, bullets: [...item.bullets, 'Nova conquista orientada a impacto.'] }
          : item
      ),
    }));
  };

  const removeBullet = (expId: string, idx: number) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) =>
        item.id === expId
          ? { ...item, bullets: item.bullets.filter((_, i) => i !== idx) }
          : item
      ),
    }));
  };

  const removeExperience = (expId: string) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== expId),
    }));
  };

  const addEducation = () => {
    onChange((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: generateSafeId('edu'),
          degree: 'Curso ou Graduação',
          institution: 'Instituição de Ensino',
          period: '2020 — 2024',
          details: '',
        },
      ],
    }));
  };

  const updateEducation = (
    eduId: string,
    field: 'degree' | 'institution' | 'period' | 'details',
    value: string
  ) => {
    onChange((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === eduId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeEducation = (eduId: string) => {
    onChange((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== eduId),
    }));
  };

  const addSkill = () => {
    const clean = newSkillText.trim();
    if (!clean) return;
    onChange((prev) => ({
      ...prev,
      skills: [...prev.skills, clean].slice(0, 30),
    }));
    setNewSkillText('');
  };

  const removeSkill = (idx: number) => {
    onChange((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== idx),
    }));
  };

  const addProject = () => {
    onChange((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: generateSafeId('prj'),
          name: 'Nome do Projeto',
          description: 'Resumo curto do impacto e tecnologias ou métodos utilizados.',
          link: '',
        },
      ],
    }));
  };

  const updateProject = (prjId: string, field: 'name' | 'description' | 'link', value: string) => {
    onChange((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === prjId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeProject = (prjId: string) => {
    onChange((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== prjId),
    }));
  };

  const addLanguage = () => {
    onChange((prev) => ({
      ...prev,
      languages: [
        ...prev.languages,
        { id: generateSafeId('lng'), name: 'Novo Idioma', level: 'Intermediário' },
      ],
    }));
  };

  const updateLanguage = (lngId: string, field: 'name' | 'level', value: string) => {
    onChange((prev) => ({
      ...prev,
      languages: prev.languages.map((item) =>
        item.id === lngId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeLanguage = (lngId: string) => {
    onChange((prev) => ({
      ...prev,
      languages: prev.languages.filter((item) => item.id !== lngId),
    }));
  };

  const addCertification = () => {
    onChange((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        {
          id: generateSafeId('crt'),
          name: 'Nome da Certificação',
          issuer: 'Instituição Emissora',
          year: '2025',
        },
      ],
    }));
  };

  const updateCertification = (
    crtId: string,
    field: 'name' | 'issuer' | 'year',
    value: string
  ) => {
    onChange((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item) =>
        item.id === crtId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeCertification = (crtId: string) => {
    onChange((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== crtId),
    }));
  };

  const renderSectionHeading = (key: SectionKey, variant: 'classic' | 'modern' | 'ats' | 'creative', compact = false) => {
    const label = SECTION_LABELS[key];
    if (variant === 'ats') {
      return (
        <div className="border-b border-slate-900 pb-1 mb-3">
          <h2
            className="text-[12px] font-bold tracking-[0.06em] uppercase text-slate-900"
            style={{ fontFamily: fonts.headingFont }}
          >
            {label}
          </h2>
        </div>
      );
    }
    if (variant === 'classic') {
      return (
        <div className="flex items-center gap-3 mb-3">
          <h2
            className="text-[13px] font-semibold tracking-[0.04em] text-slate-900 whitespace-nowrap"
            style={{ fontFamily: fonts.headingFont, color: accent }}
          >
            {label}
          </h2>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
      );
    }
    if (variant === 'creative') {
      return (
        <div className="mb-3 flex items-center gap-2">
          <h2
            className="text-[13px] font-bold tracking-tight text-slate-900"
            style={{ fontFamily: fonts.headingFont }}
          >
            {label}
          </h2>
          <span className="h-[2px] w-7 rounded-full inline-block" style={{ backgroundColor: accent }} />
        </div>
      );
    }
    // modern
    return (
      <div className={compact ? 'mb-2.5 pb-1 border-b border-slate-200' : 'mb-3 pb-1 border-b border-slate-200'}>
        <h2
          className="text-[11.5px] font-bold tracking-[0.08em] uppercase"
          style={{ fontFamily: fonts.headingFont, color: accent }}
        >
          {label}
        </h2>
      </div>
    );
  };

  const renderSectionBody = (
    key: SectionKey,
    variant: 'classic' | 'modern' | 'ats' | 'creative',
    inSidebar = false
  ) => {
    switch (key) {
      case 'summary':
        return (
          <section key={key} className="mb-6">
            {renderSectionHeading(key, variant, inSidebar)}
            <EditableText
              as="p"
              multiline
              maxLength={2000}
              value={resume.summary}
              onChange={(val) => onChange((prev) => ({ ...prev, summary: val }))}
              placeholder="Escreva um resumo profissional objetivo..."
              className="text-[12.5px] leading-[1.62] text-slate-700 block"
            />
          </section>
        );

      case 'experiences':
        return (
          <section key={key} className="mb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">{renderSectionHeading(key, variant, inSidebar)}</div>
              <button
                type="button"
                data-no-export="true"
                onClick={addExperience}
                className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Experiência
              </button>
            </div>
            <div className="space-y-4">
              {resume.experiences.map((exp) => {
                const isEnhancing = enhancingExpId === exp.id;
                return (
                  <div key={exp.id} className="group relative">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <EditableText
                          as="h3"
                          value={exp.role}
                          onChange={(val) => updateExperience(exp.id, 'role', val)}
                          placeholder="Cargo"
                          className="text-[13.5px] font-semibold text-slate-900 inline-block"
                          style={{ fontFamily: fonts.headingFont }}
                        />
                        <div className="text-[12px] text-slate-600 flex flex-wrap items-center gap-x-1.5">
                          <EditableText
                            value={exp.company}
                            onChange={(val) => updateExperience(exp.id, 'company', val)}
                            placeholder="Empresa"
                            className="font-medium text-slate-700"
                            style={variant === 'ats' ? undefined : { color: accent }}
                          />
                          {(exp.location || true) && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <EditableText
                                value={exp.location}
                                onChange={(val) => updateExperience(exp.id, 'location', val)}
                                placeholder="Local"
                                className="text-slate-500"
                              />
                            </>
                          )}
                        </div>
                      </div>
                      <EditableText
                        value={exp.period}
                        onChange={(val) => updateExperience(exp.id, 'period', val)}
                        placeholder="Período"
                        className="text-[11.5px] text-slate-500 font-mono-tabular whitespace-nowrap shrink-0"
                      />
                    </div>

                    <ul className="mt-2 space-y-1.5 pl-4 list-disc marker:text-slate-400">
                      {exp.bullets.map((bullet, idx) => (
                        <li key={idx} className="text-[12px] leading-[1.55] text-slate-700 group/bullet relative pr-5">
                          <EditableText
                            multiline
                            value={bullet}
                            onChange={(val) => updateBullet(exp.id, idx, val)}
                            placeholder="Conquista ou responsabilidade..."
                            className="block w-full"
                          />
                          <button
                            type="button"
                            data-no-export="true"
                            onClick={() => removeBullet(exp.id, idx)}
                            title="Remover tópico"
                            className="opacity-0 group-hover/bullet:opacity-100 absolute right-0 top-0.5 text-slate-400 hover:text-red-600 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div
                      data-no-export="true"
                      className="mt-1.5 flex items-center gap-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                    >
                      <button
                        type="button"
                        onClick={() => addBullet(exp.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900"
                      >
                        <Plus className="w-3 h-3" />
                        Tópico
                      </button>
                      <button
                        type="button"
                        disabled={isEnhancing || exp.bullets.length === 0}
                        onClick={() => void onEnhanceExperience(exp.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-900 disabled:opacity-50"
                      >
                        {isEnhancing ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        {isEnhancing ? 'Otimizando...' : 'Melhorar com IA'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-red-600 ml-auto"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remover
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'education':
        return (
          <section key={key} className="mb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">{renderSectionHeading(key, variant, inSidebar)}</div>
              <button
                type="button"
                data-no-export="true"
                onClick={addEducation}
                className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Formação
              </button>
            </div>
            <div className="space-y-3">
              {resume.education.map((ed) => (
                <div key={ed.id} className="group relative">
                  <div className="flex items-baseline justify-between gap-3">
                    <EditableText
                      as="h3"
                      value={ed.degree}
                      onChange={(val) => updateEducation(ed.id, 'degree', val)}
                      placeholder="Curso / Titulação"
                      className="text-[13px] font-semibold text-slate-900"
                    />
                    <EditableText
                      value={ed.period}
                      onChange={(val) => updateEducation(ed.id, 'period', val)}
                      placeholder="Período"
                      className="text-[11.5px] text-slate-500 font-mono-tabular whitespace-nowrap shrink-0"
                    />
                  </div>
                  <EditableText
                    value={ed.institution}
                    onChange={(val) => updateEducation(ed.id, 'institution', val)}
                    placeholder="Instituição"
                    className="text-[12px] text-slate-600 block mt-0.5"
                  />
                  {(ed.details || true) && (
                    <EditableText
                      multiline
                      value={ed.details}
                      onChange={(val) => updateEducation(ed.id, 'details', val)}
                      placeholder="Detalhes opcionais..."
                      className={`text-[11.5px] text-slate-500 block mt-0.5 ${
                        !ed.details ? 'opacity-0 group-hover:opacity-100 focus:opacity-100' : ''
                      }`}
                    />
                  )}
                  <button
                    type="button"
                    data-no-export="true"
                    onClick={() => removeEducation(ed.id)}
                    title="Remover formação"
                    className="opacity-0 group-hover:opacity-100 absolute -right-5 top-0.5 text-slate-400 hover:text-red-600 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        );

      case 'skills':
        return (
          <section key={key} className="mb-6">
            {renderSectionHeading(key, variant, inSidebar)}
            {variant === 'ats' ? (
              <div className="text-[12px] leading-[1.65] text-slate-700 flex flex-wrap items-center gap-x-2 gap-y-1">
                {resume.skills.map((skill, idx) => (
                  <span key={`${skill}-${idx}`} className="group/sk inline-flex items-center gap-1">
                    <span>{skill}</span>
                    <button
                      type="button"
                      data-no-export="true"
                      onClick={() => removeSkill(idx)}
                      className="opacity-0 group-hover/sk:opacity-100 text-slate-400 hover:text-red-600 text-[10px]"
                      title="Remover competência"
                    >
                      ×
                    </button>
                    {idx < resume.skills.length - 1 && (
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            ) : inSidebar ? (
              <ul className="space-y-1.5 text-[12px] text-slate-700">
                {resume.skills.map((skill, idx) => (
                  <li
                    key={`${skill}-${idx}`}
                    className="group/sk flex items-center justify-between gap-2 pb-1 border-b border-slate-200/70 last:border-b-0"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      data-no-export="true"
                      onClick={() => removeSkill(idx)}
                      className="opacity-0 group-hover/sk:opacity-100 text-slate-400 hover:text-red-600 text-xs leading-none"
                      title="Remover competência"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-[12px] text-slate-700">
                {resume.skills.map((skill, idx) => (
                  <div key={`${skill}-${idx}`} className="group/sk flex items-center justify-between gap-1.5">
                    <span className="truncate">{skill}</span>
                    <button
                      type="button"
                      data-no-export="true"
                      onClick={() => removeSkill(idx)}
                      className="opacity-0 group-hover/sk:opacity-100 text-slate-400 hover:text-red-600 text-xs shrink-0"
                      title="Remover competência"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div data-no-export="true" className="mt-2.5 flex items-center gap-1.5">
              <input
                type="text"
                value={newSkillText}
                onChange={(e) => setNewSkillText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Adicionar competência..."
                className="flex-1 min-w-0 text-[11px] bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={addSkill}
                className="text-[11px] font-medium px-2 py-1 text-slate-600 hover:text-blue-700 border border-slate-200 rounded bg-white whitespace-nowrap shrink-0"
              >
                + Adicionar
              </button>
            </div>
          </section>
        );

      case 'projects':
        return (
          <section key={key} className="mb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">{renderSectionHeading(key, variant, inSidebar)}</div>
              <button
                type="button"
                data-no-export="true"
                onClick={addProject}
                className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Projeto
              </button>
            </div>
            {resume.projects.length === 0 ? (
              <p data-no-export="true" className="text-[11.5px] text-slate-400 italic">
                Nenhum projeto adicionado. Clique em + Projeto ou oculte esta seção.
              </p>
            ) : (
              <div className="space-y-3">
                {resume.projects.map((prj) => (
                  <div key={prj.id} className="group relative">
                    <div className="flex items-baseline justify-between gap-3">
                      <EditableText
                        as="h3"
                        value={prj.name}
                        onChange={(val) => updateProject(prj.id, 'name', val)}
                        placeholder="Nome do projeto"
                        className="text-[12.5px] font-semibold text-slate-900"
                      />
                      <EditableText
                        value={prj.link}
                        onChange={(val) => updateProject(prj.id, 'link', val)}
                        placeholder="link opcional"
                        className={`text-[11px] text-slate-500 ${
                          !prj.link ? 'opacity-0 group-hover:opacity-100 focus:opacity-100' : ''
                        }`}
                      />
                    </div>
                    <EditableText
                      multiline
                      value={prj.description}
                      onChange={(val) => updateProject(prj.id, 'description', val)}
                      placeholder="Descrição curta do projeto e impacto..."
                      className="text-[12px] leading-[1.55] text-slate-700 block mt-0.5"
                    />
                    <button
                      type="button"
                      data-no-export="true"
                      onClick={() => removeProject(prj.id)}
                      title="Remover projeto"
                      className="opacity-0 group-hover:opacity-100 absolute -right-5 top-0.5 text-slate-400 hover:text-red-600 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case 'languages':
        return (
          <section key={key} className="mb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">{renderSectionHeading(key, variant, inSidebar)}</div>
              <button
                type="button"
                data-no-export="true"
                onClick={addLanguage}
                className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Idioma
              </button>
            </div>
            <div className={inSidebar ? 'space-y-1.5' : 'flex flex-wrap gap-x-6 gap-y-1.5'}>
              {resume.languages.map((lng) => (
                <div
                  key={lng.id}
                  className="group relative flex items-center justify-between gap-2 text-[12px]"
                >
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={lng.name}
                      onChange={(val) => updateLanguage(lng.id, 'name', val)}
                      placeholder="Idioma"
                      className="font-medium text-slate-900"
                    />
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <EditableText
                      value={lng.level}
                      onChange={(val) => updateLanguage(lng.id, 'level', val)}
                      placeholder="Nível"
                      className="text-slate-600"
                    />
                  </div>
                  <button
                    type="button"
                    data-no-export="true"
                    onClick={() => removeLanguage(lng.id)}
                    title="Remover idioma"
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        );

      case 'certifications':
        return (
          <section key={key} className="mb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">{renderSectionHeading(key, variant, inSidebar)}</div>
              <button
                type="button"
                data-no-export="true"
                onClick={addCertification}
                className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Certificação
              </button>
            </div>
            {resume.certifications.length === 0 ? (
              <p data-no-export="true" className="text-[11.5px] text-slate-400 italic">
                Nenhuma certificação adicionada.
              </p>
            ) : (
              <div className="space-y-2">
                {resume.certifications.map((crt) => (
                  <div key={crt.id} className="group relative flex items-baseline justify-between gap-3 text-[12px]">
                    <div className="min-w-0">
                      <EditableText
                        value={crt.name}
                        onChange={(val) => updateCertification(crt.id, 'name', val)}
                        placeholder="Certificação"
                        className="font-medium text-slate-900"
                      />
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">
                        ·
                      </span>
                      <EditableText
                        value={crt.issuer}
                        onChange={(val) => updateCertification(crt.id, 'issuer', val)}
                        placeholder="Instituição"
                        className="text-slate-600"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <EditableText
                        value={crt.year}
                        onChange={(val) => updateCertification(crt.id, 'year', val)}
                        placeholder="Ano"
                        className="text-[11.5px] text-slate-500 font-mono-tabular"
                      />
                      <button
                        type="button"
                        data-no-export="true"
                        onClick={() => removeCertification(crt.id)}
                        title="Remover certificação"
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
    }
  };

  const contactItems: Array<{ key: keyof typeof personal; placeholder: string }> = [
    { key: 'email', placeholder: 'email@exemplo.com' },
    { key: 'phone', placeholder: '(11) 99999-0000' },
    { key: 'location', placeholder: 'Cidade, UF' },
    { key: 'linkedin', placeholder: 'linkedin.com/in/voce' },
    { key: 'website', placeholder: 'portfolio.com' },
  ];

  // Filter out empty optional links when exporting, but show email/phone/location cleanly
  const renderContactLine = (textClass = 'text-slate-600', sepClass = 'text-slate-300') => (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] ${textClass}`}>
      {contactItems.map((item, idx) => {
        const val = personal[item.key];
        const isOptionalLink = item.key === 'website' || item.key === 'linkedin';
        if (isOptionalLink && !val) return null;
        return (
          <React.Fragment key={item.key}>
            {idx > 0 && val && (
              <span aria-hidden="true" className={sepClass}>
                ·
              </span>
            )}
            <EditableText
              value={val}
              onChange={(next) => updatePersonal(item.key, next)}
              placeholder={item.placeholder}
            />
          </React.Fragment>
        );
      })}
    </div>
  );

  // Split sections for 2-column templates while preserving user's relative ordering
  const sidebarKeys = new Set<SectionKey>(['skills', 'languages', 'certifications']);
  const sidebarSections = visibleSections.filter((s) => sidebarKeys.has(s));
  const mainSections = visibleSections.filter((s) => !sidebarKeys.has(s));

  return (
    <div
      id="resume-sheet-printable"
      ref={sheetRef}
      style={{ fontFamily: fonts.bodyFont }}
      className="w-[794px] min-h-[1123px] bg-white text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.08)] border border-slate-200/80 mx-auto relative overflow-hidden"
    >
      {/* TEMPLATE 1: CLÁSSICO EXECUTIVO */}
      {style.template === 'classic' && (
        <div className="px-12 py-11">
          <header className="pb-6 mb-7 border-b-2" style={{ borderColor: accent }}>
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <EditableText
                  as="h1"
                  value={personal.fullName}
                  onChange={(val) => updatePersonal('fullName', val)}
                  placeholder="Seu Nome Completo"
                  className="text-[30px] font-bold tracking-tight text-slate-950 leading-tight block"
                  style={{ fontFamily: fonts.headingFont }}
                />
                <EditableText
                  as="p"
                  value={personal.role}
                  onChange={(val) => updatePersonal('role', val)}
                  placeholder="Cargo ou Especialidade"
                  className="text-[14px] font-medium mt-1 block"
                  style={{ color: accent }}
                />
                <div className="mt-3">{renderContactLine('text-slate-600', 'text-slate-300')}</div>
              </div>
              {style.showPhoto && (
                <AvatarFrame
                  photoUrl={personal.photoUrl}
                  fullName={personal.fullName}
                  sizeClass="w-[82px] h-[82px]"
                  roundedClass="rounded-lg"
                />
              )}
            </div>
          </header>

          <div>{visibleSections.map((key) => renderSectionBody(key, 'classic', false))}</div>
        </div>
      )}

      {/* TEMPLATE 2: MODERNO EM DUAS COLUNAS */}
      {style.template === 'modern' && (
        <div className="grid grid-cols-[248px_1fr] min-h-[1123px]">
          <aside className="bg-[#f8fafc] border-r border-slate-200 px-7 py-10">
            {style.showPhoto && (
              <div className="mb-6">
                <AvatarFrame
                  photoUrl={personal.photoUrl}
                  fullName={personal.fullName}
                  sizeClass="w-[104px] h-[104px]"
                  roundedClass="rounded-xl"
                />
              </div>
            )}

            <div className="mb-7">
              <h2
                className="text-[11px] font-bold tracking-[0.08em] uppercase pb-1 mb-2.5 border-b border-slate-200"
                style={{ fontFamily: fonts.headingFont, color: accent }}
              >
                Contato
              </h2>
              <div className="space-y-1.5 text-[11.5px] text-slate-700 break-words">
                <EditableText
                  as="div"
                  value={personal.email}
                  onChange={(val) => updatePersonal('email', val)}
                  placeholder="email@exemplo.com"
                />
                <EditableText
                  as="div"
                  value={personal.phone}
                  onChange={(val) => updatePersonal('phone', val)}
                  placeholder="(11) 99999-0000"
                />
                <EditableText
                  as="div"
                  value={personal.location}
                  onChange={(val) => updatePersonal('location', val)}
                  placeholder="Cidade, UF"
                />
                {personal.linkedin && (
                  <EditableText
                    as="div"
                    value={personal.linkedin}
                    onChange={(val) => updatePersonal('linkedin', val)}
                    placeholder="linkedin.com/in/voce"
                    className="text-slate-600"
                  />
                )}
                {personal.website && (
                  <EditableText
                    as="div"
                    value={personal.website}
                    onChange={(val) => updatePersonal('website', val)}
                    placeholder="portfolio.com"
                    className="text-slate-600"
                  />
                )}
              </div>
            </div>

            <div>{sidebarSections.map((key) => renderSectionBody(key, 'modern', true))}</div>
          </aside>

          <main className="px-10 py-10">
            <header className="mb-7 pb-5 border-b border-slate-200">
              <EditableText
                as="h1"
                value={personal.fullName}
                onChange={(val) => updatePersonal('fullName', val)}
                placeholder="Seu Nome Completo"
                className="text-[30px] font-bold tracking-tight text-slate-950 leading-tight block"
                style={{ fontFamily: fonts.headingFont }}
              />
              <EditableText
                as="p"
                value={personal.role}
                onChange={(val) => updatePersonal('role', val)}
                placeholder="Cargo ou Especialidade"
                className="text-[14px] font-medium mt-1.5 block"
                style={{ color: accent }}
              />
            </header>

            <div>{mainSections.map((key) => renderSectionBody(key, 'modern', false))}</div>
          </main>
        </div>
      )}

      {/* TEMPLATE 3: MINIMALISTA ATS */}
      {style.template === 'ats' && (
        <div className="px-12 py-10">
          <header className="mb-6 pb-4 border-b border-slate-300">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <EditableText
                  as="h1"
                  value={personal.fullName}
                  onChange={(val) => updatePersonal('fullName', val)}
                  placeholder="Seu Nome Completo"
                  className="text-[26px] font-bold tracking-tight text-slate-950 leading-tight block"
                  style={{ fontFamily: fonts.headingFont }}
                />
                <EditableText
                  as="p"
                  value={personal.role}
                  onChange={(val) => updatePersonal('role', val)}
                  placeholder="Cargo ou Especialidade"
                  className="text-[13.5px] font-medium text-slate-700 mt-0.5 block"
                />
                <div className="mt-2">{renderContactLine('text-slate-700', 'text-slate-400')}</div>
              </div>
              {style.showPhoto && personal.photoUrl && (
                <AvatarFrame
                  photoUrl={personal.photoUrl}
                  fullName={personal.fullName}
                  sizeClass="w-[68px] h-[68px]"
                  roundedClass="rounded-md"
                />
              )}
            </div>
          </header>

          <div>{visibleSections.map((key) => renderSectionBody(key, 'ats', false))}</div>
        </div>
      )}

      {/* TEMPLATE 4: CRIATIVO EDITORIAL */}
      {style.template === 'creative' && (
        <div className="min-h-[1123px] flex flex-col">
          <header className="px-11 py-9 text-white" style={{ backgroundColor: accent }}>
            <div className="flex items-center justify-between gap-6">
              <div className="min-w-0 flex-1">
                <EditableText
                  as="h1"
                  value={personal.fullName}
                  onChange={(val) => updatePersonal('fullName', val)}
                  placeholder="Seu Nome Completo"
                  className="text-[31px] font-bold tracking-tight text-white leading-tight block hover:bg-white/15 focus:bg-white/20"
                  style={{ fontFamily: fonts.headingFont }}
                />
                <EditableText
                  as="p"
                  value={personal.role}
                  onChange={(val) => updatePersonal('role', val)}
                  placeholder="Cargo ou Especialidade"
                  className="text-[14px] text-white/90 font-medium mt-1.5 block hover:bg-white/15 focus:bg-white/20"
                />
                <div className="mt-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-white/85">
                    {contactItems.map((item, idx) => {
                      const val = personal[item.key];
                      const isOptionalLink = item.key === 'website' || item.key === 'linkedin';
                      if (isOptionalLink && !val) return null;
                      return (
                        <React.Fragment key={item.key}>
                          {idx > 0 && val && (
                            <span aria-hidden="true" className="text-white/40">
                              ·
                            </span>
                          )}
                          <EditableText
                            value={val}
                            onChange={(next) => updatePersonal(item.key, next)}
                            placeholder={item.placeholder}
                            className="hover:bg-white/15 focus:bg-white/20"
                          />
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
              {style.showPhoto && (
                <AvatarFrame
                  photoUrl={personal.photoUrl}
                  fullName={personal.fullName}
                  sizeClass="w-[92px] h-[92px]"
                  roundedClass="rounded-2xl"
                  borderColor="rgba(255,255,255,0.35)"
                />
              )}
            </div>
          </header>

          <div className="grid grid-cols-[1fr_240px] gap-9 px-11 py-9 flex-1">
            <div className="min-w-0">
              {mainSections.map((key) => renderSectionBody(key, 'creative', false))}
            </div>
            <div className="min-w-0 border-l border-slate-200 pl-7">
              {sidebarSections.map((key) => renderSectionBody(key, 'creative', true))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
