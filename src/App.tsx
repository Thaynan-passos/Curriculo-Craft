/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Download,
  Loader2,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AiStructurePanel } from './components/AiStructurePanel';
import { ImpactPhrasesPanel } from './components/ImpactPhrasesPanel';
import { LibraryPanel } from './components/LibraryPanel';
import { ResumeSheet } from './components/ResumeSheet';
import { StylePanel } from './components/StylePanel';
import { useFirebaseAuth } from './contexts/FirebaseContext';
import { createBlankResume, createSampleResume } from './data/impactPhrases';
import { exportResumeToPdf, triggerAtsPrintPdf } from './lib/pdfExport';
import { enhanceExperienceBullets, structureFreeformText } from './services/aiService';
import {
  clearGuestDraft,
  createCloudResume,
  deleteCloudResume,
  loadGuestDraft,
  saveGuestDraft,
  subscribeUserResumes,
  updateCloudResume,
} from './services/resumeStore';
import {
  ResumeDocument,
  TEMPLATE_META,
  TemplateId,
  generateSafeId,
} from './types/resume';

type StudioTab = 'ai' | 'style' | 'phrases' | 'library';

const NAV_TABS: Array<{ id: StudioTab; label: string }> = [
  { id: 'ai', label: 'Estruturar IA' },
  { id: 'style', label: 'Modelos e Estilo' },
  { id: 'phrases', label: 'Frases de Impacto' },
  { id: 'library', label: 'Meus Currículos' },
];

const ZOOM_STEPS = [0.7, 0.85, 0.95, 1.05];

export default function App() {
  const { user, authReady } = useFirebaseAuth();

  const [activeTab, setActiveTab] = useState<StudioTab>('ai');
  const [mobileView, setMobileView] = useState<'panel' | 'preview'>('panel');
  const [zoomIndex, setZoomIndex] = useState(1); // 0.85 default fits comfortably beside 420px panel on 1440px

  // Active resume & cloud list
  const [activeResume, setActiveResume] = useState<ResumeDocument>(() => {
    const savedGuest = loadGuestDraft();
    return savedGuest ?? createSampleResume('guest');
  });
  const [cloudResumes, setCloudResumes] = useState<ResumeDocument[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);

  // Sync / AI / Export states
  const [syncState, setSyncState] = useState<'local' | 'saving' | 'saved' | 'error'>('local');
  const [isStructuring, setIsStructuring] = useState(false);
  const [aiStructureError, setAiStructureError] = useState<string | null>(null);
  const [enhancingExpId, setEnhancingExpId] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const guestModifiedRef = useRef(false);
  const migratedForUidRef = useRef<string | null>(null);
  const activeResumeRef = useRef(activeResume);
  activeResumeRef.current = activeResume;

  if (fatalError) {
    throw fatalError;
  }

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // Subscribe to user's cloud resumes when authenticated
  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      setCloudResumes([]);
      setLoadingCloud(false);
      setSyncState('local');
      migratedForUidRef.current = null;
      return;
    }

    setLoadingCloud(true);
    let initialSnapshotHandled = false;

    const unsubscribe = subscribeUserResumes(
      user.uid,
      (items) => {
        setCloudResumes(items);
        setLoadingCloud(false);

        if (!initialSnapshotHandled) {
          initialSnapshotHandled = true;
          const shouldMigrateGuest =
            migratedForUidRef.current !== user.uid &&
            (items.length === 0 || guestModifiedRef.current);

          if (shouldMigrateGuest) {
            migratedForUidRef.current = user.uid;
            const draftToSave: ResumeDocument = {
              ...activeResumeRef.current,
              id: generateSafeId('res'),
              ownerId: user.uid,
            };
            setActiveResume(draftToSave);
            setSyncState('saving');
            void createCloudResume(draftToSave, user.uid)
              .then(() => {
                clearGuestDraft();
                guestModifiedRef.current = false;
                dirtyRef.current = false;
                setSyncState('saved');
                notify('Currículo sincronizado com sua conta Google.');
              })
              .catch((err) => {
                setSyncState('error');
                if (err instanceof Error) setFatalError(err);
              });
          } else if (items.length > 0) {
            migratedForUidRef.current = user.uid;
            const matching = items.find((i) => i.id === activeResumeRef.current.id);
            if (!matching) {
              dirtyRef.current = false;
              setActiveResume(items[0]);
            }
            setSyncState('saved');
          }
        }
      },
      (err) => {
        setLoadingCloud(false);
        setSyncState('error');
        setFatalError(err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [authReady, user, notify]);

  // Debounced persistence (Firestore if logged in, localStorage if guest)
  useEffect(() => {
    if (!dirtyRef.current) return;

    if (!user) {
      guestModifiedRef.current = true;
      saveGuestDraft(activeResume);
      setSyncState('local');
      return;
    }

    if (activeResume.ownerId !== user.uid) return;

    setSyncState('saving');
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    const snapshotToSave = activeResume;
    saveTimerRef.current = window.setTimeout(() => {
      void updateCloudResume(snapshotToSave, user.uid)
        .then(() => {
          dirtyRef.current = false;
          setSyncState('saved');
        })
        .catch((err) => {
          setSyncState('error');
          if (err instanceof Error) setFatalError(err);
        });
    }, 900);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [activeResume, user]);

  const handleResumeChange = useCallback(
    (updater: (prev: ResumeDocument) => ResumeDocument) => {
      dirtyRef.current = true;
      setActiveResume((prev) => ({
        ...updater(prev),
        updatedAt: Date.now(),
      }));
    },
    []
  );

  // AI Structure Freeform Text
  const handleAiStructure = async (params: {
    sourceText: string;
    targetRole: string;
    autoSelectTemplate: boolean;
  }) => {
    setIsStructuring(true);
    setAiStructureError(null);
    try {
      const result = await structureFreeformText({
        sourceText: params.sourceText,
        targetRole: params.targetRole,
        preferredTemplate: activeResume.style.template,
        autoSelectTemplate: params.autoSelectTemplate,
      });

      dirtyRef.current = true;
      setActiveResume((prev) => {
        const nextTemplate: TemplateId = params.autoSelectTemplate
          ? result.recommendedTemplate
          : prev.style.template;

        const nextHidden = [...prev.style.hiddenSections].filter((sec) => {
          if (sec === 'projects' && result.projects.length > 0) return false;
          if (sec === 'certifications' && result.certifications.length > 0) return false;
          if (sec === 'languages' && result.languages.length > 0) return false;
          return true;
        });

        return {
          ...prev,
          title: result.title || prev.title,
          personal: {
            ...result.personal,
            photoUrl: prev.personal.photoUrl,
          },
          summary: result.summary,
          experiences: result.experiences,
          education: result.education,
          skills: result.skills,
          projects: result.projects,
          languages: result.languages,
          certifications: result.certifications,
          sourceText: params.sourceText,
          style: {
            ...prev.style,
            template: nextTemplate,
            hiddenSections: nextHidden,
          },
          updatedAt: Date.now(),
        };
      });

      notify(`Conteúdo estruturado no modelo ${TEMPLATE_META[params.autoSelectTemplate ? result.recommendedTemplate : activeResume.style.template].name}.`);
      return {
        recommendedTemplate: params.autoSelectTemplate
          ? result.recommendedTemplate
          : activeResume.style.template,
        templateReason: result.templateReason,
      };
    } catch (err) {
      setAiStructureError(
        err instanceof Error ? err.message : 'Não foi possível estruturar o texto agora.'
      );
      return null;
    } finally {
      setIsStructuring(false);
    }
  };

  // AI Enhance Single Experience Bullets
  const handleEnhanceExperience = async (expId: string) => {
    const target = activeResume.experiences.find((e) => e.id === expId);
    if (!target || target.bullets.length === 0) return;

    setEnhancingExpId(expId);
    try {
      const enhanced = await enhanceExperienceBullets({
        role: target.role,
        company: target.company,
        bullets: target.bullets,
        targetRole: activeResume.personal.role,
      });
      handleResumeChange((prev) => ({
        ...prev,
        experiences: prev.experiences.map((exp) =>
          exp.id === expId ? { ...exp, bullets: enhanced } : exp
        ),
      }));
      notify('Tópicos da experiência otimizados com IA.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Falha ao otimizar tópicos.');
    } finally {
      setEnhancingExpId(null);
    }
  };

  // Impact phrase insertions
  const handleInsertIntoSummary = (phrase: string) => {
    handleResumeChange((prev) => ({
      ...prev,
      summary: prev.summary.trim() ? `${prev.summary.trim()} ${phrase}` : phrase,
    }));
  };

  const handleInsertIntoExperience = (expId: string, phrase: string) => {
    handleResumeChange((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === expId ? { ...exp, bullets: [...exp.bullets, phrase] } : exp
      ),
    }));
  };

  // Library actions
  const handleSelectResume = (resume: ResumeDocument) => {
    dirtyRef.current = false;
    setActiveResume(resume);
    setMobileView('preview');
  };

  const handleCreateNew = async (mode: 'blank' | 'sample') => {
    const ownerId = user?.uid ?? 'guest';
    const next = mode === 'blank' ? createBlankResume(ownerId) : createSampleResume(ownerId);
    if (user) {
      setSyncState('saving');
      try {
        await createCloudResume(next, user.uid);
        dirtyRef.current = false;
        setActiveResume(next);
        setSyncState('saved');
        notify('Novo currículo criado na nuvem.');
      } catch (err) {
        setSyncState('error');
        if (err instanceof Error) setFatalError(err);
      }
    } else {
      dirtyRef.current = true;
      setActiveResume(next);
      saveGuestDraft(next);
      notify('Novo rascunho pronto para edição.');
    }
  };

  const handleDuplicateResume = async (source: ResumeDocument) => {
    if (!user) return;
    const copy: ResumeDocument = {
      ...source,
      id: generateSafeId('res'),
      ownerId: user.uid,
      title: `${source.title} (Cópia)`.slice(0, 120),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSyncState('saving');
    try {
      await createCloudResume(copy, user.uid);
      dirtyRef.current = false;
      setActiveResume(copy);
      setSyncState('saved');
      notify('Cópia criada na nuvem.');
    } catch (err) {
      setSyncState('error');
      if (err instanceof Error) setFatalError(err);
    }
  };

  const handleDeleteResume = async (resumeId: string) => {
    if (!user) return;
    try {
      await deleteCloudResume(resumeId);
      const remaining = cloudResumes.filter((r) => r.id !== resumeId);
      if (activeResume.id === resumeId && remaining.length > 0) {
        dirtyRef.current = false;
        setActiveResume(remaining[0]);
      }
      notify('Currículo excluído.');
    } catch (err) {
      if (err instanceof Error) setFatalError(err);
    }
  };

  // Direct PDF Export
  const handleExportPdf = async () => {
    if (!sheetRef.current || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const fileLabel = activeResume.personal.fullName
        ? `Curriculo_${activeResume.personal.fullName}`
        : activeResume.title;
      await exportResumeToPdf(sheetRef.current, fileLabel);
      notify('PDF exportado com sucesso.');
    } catch (err) {
      console.error('PDF export error:', err);
      notify('Erro ao gerar PDF direto. Use o botão PDF ATS (Imprimir) como alternativa.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const currentZoom = ZOOM_STEPS[zoomIndex];
  const libraryList = user ? cloudResumes : [activeResume];
  const quickTemplates: TemplateId[] = ['classic', 'modern', 'ats', 'creative'];

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f7f9] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="h-14 bg-white border-b border-slate-200 px-5 lg:px-7 flex items-center justify-between gap-8 shrink-0 z-20">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('ai');
          }}
          className="text-[18px] font-bold tracking-tight text-slate-950 font-display whitespace-nowrap shrink-0"
        >
          FolioCV
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Ferramentas do estúdio"
          className="hidden md:flex items-center gap-6 h-full"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileView('panel');
                }}
                className={`h-full inline-flex items-center text-[13.5px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#1d4ed8] text-slate-950'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            disabled={isExportingPdf}
            onClick={() => void handleExportPdf()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExportingPdf ? 'Gerando PDF...' : 'Exportar PDF'}
          </button>
        </div>
      </header>

      {/* Mobile Compact Switcher (not sticky, keeps viewport clean) */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setMobileView('panel');
              }}
              className={`px-2.5 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 ${
                activeTab === tab.id && mobileView === 'panel'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMobileView((v) => (v === 'panel' ? 'preview' : 'panel'))}
          className="px-3 py-1.5 rounded-md border border-slate-200 text-[12px] font-medium text-slate-800 whitespace-nowrap shrink-0"
        >
          {mobileView === 'panel' ? 'Ver folha A4' : 'Voltar ao editor'}
        </button>
      </div>

      {/* Main Studio Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 lg:h-[calc(100vh-3.5rem)]">
        {/* Left Functional Inspector */}
        <aside
          className={`${
            mobileView === 'panel' ? 'block' : 'hidden'
          } lg:block w-full lg:w-[410px] xl:w-[440px] bg-white border-r border-slate-200 overflow-y-auto shrink-0`}
        >
          {activeTab === 'ai' && (
            <AiStructurePanel
              sourceText={activeResume.sourceText}
              onSourceTextChange={(val) =>
                handleResumeChange((prev) => ({ ...prev, sourceText: val }))
              }
              currentTemplate={activeResume.style.template}
              onStructure={handleAiStructure}
              isStructuring={isStructuring}
              error={aiStructureError}
            />
          )}

          {activeTab === 'style' && (
            <StylePanel
              resume={activeResume}
              onChange={handleResumeChange}
              onNotify={notify}
            />
          )}

          {activeTab === 'phrases' && (
            <ImpactPhrasesPanel
              currentRole={activeResume.personal.role}
              experiences={activeResume.experiences}
              onInsertIntoSummary={handleInsertIntoSummary}
              onInsertIntoExperience={handleInsertIntoExperience}
              onNotify={notify}
            />
          )}

          {activeTab === 'library' && (
            <LibraryPanel
              resumes={libraryList}
              activeResumeId={activeResume.id}
              loadingCloud={loadingCloud}
              onSelectResume={handleSelectResume}
              onCreateNew={handleCreateNew}
              onDuplicateResume={handleDuplicateResume}
              onDeleteResume={handleDeleteResume}
            />
          )}
        </aside>

        {/* Right Live A4 Preview Desk */}
        <main
          className={`${
            mobileView === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 flex-col min-w-0 bg-[#f6f7f9]`}
        >
          {/* Contextual Document Toolbar */}
          <div className="bg-white/90 border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <input
                type="text"
                aria-label="Título do currículo"
                value={activeResume.title}
                onChange={(e) =>
                  handleResumeChange((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Título do currículo"
                className="min-w-[160px] max-w-[260px] text-[13px] font-semibold text-slate-900 bg-transparent border border-transparent hover:border-slate-200 focus:border-[#1d4ed8] focus:bg-white rounded px-2 py-1 focus:outline-none truncate"
              />

              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className="inline-flex items-center gap-1.5 text-[12px] text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {syncState === 'saving' && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1d4ed8]" />
                    <span>Salvando...</span>
                  </>
                )}
                {syncState === 'saved' && (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Salvo na nuvem</span>
                  </>
                )}
                {syncState === 'local' && (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-slate-400" />
                    <span>Rascunho local · Entrar</span>
                  </>
                )}
                {syncState === 'error' && (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-red-600" />
                    <span className="text-red-700">Erro ao sincronizar</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Quick Template Switcher */}
              <div className="hidden xl:flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
                {quickTemplates.map((tpl) => {
                  const active = activeResume.style.template === tpl;
                  const shortLabel =
                    tpl === 'classic'
                      ? 'Clássico'
                      : tpl === 'modern'
                      ? 'Moderno'
                      : tpl === 'ats'
                      ? 'ATS'
                      : 'Criativo';
                  return (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() =>
                        handleResumeChange((prev) => ({
                          ...prev,
                          style: { ...prev.style, template: tpl },
                        }))
                      }
                      className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Zoom controls */}
              <div className="flex items-center gap-1 border border-slate-200 bg-white rounded-lg px-1 py-0.5">
                <button
                  type="button"
                  disabled={zoomIndex === 0}
                  onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
                  title="Diminuir zoom"
                  className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11.5px] text-slate-600 font-mono-tabular px-1 select-none">
                  {Math.round(currentZoom * 100)}%
                </span>
                <button
                  type="button"
                  disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  onClick={() => setZoomIndex((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
                  title="Aumentar zoom"
                  className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Selectable Vector ATS Print PDF */}
              <button
                type="button"
                onClick={triggerAtsPrintPdf}
                title="Abrir impressão A4 com texto vetorial selecionável para robôs ATS"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                PDF ATS
              </button>
            </div>
          </div>

          {/* Centered A4 Desk */}
          <div className="flex-1 overflow-auto px-6 py-8">
            <div className="text-center text-[12px] text-slate-500 mb-4 select-none">
              Clique diretamente em qualquer texto na folha para editar no local · Formato A4 (210 ×
              297 mm)
            </div>

            <div className="flex justify-center pb-12">
              <div
                style={{
                  transform: `scale(${currentZoom})`,
                  transformOrigin: 'top center',
                  marginBottom: `${(currentZoom - 1) * 1123}px`,
                }}
                className="transition-transform duration-150"
              >
                <ResumeSheet
                  resume={activeResume}
                  onChange={handleResumeChange}
                  onEnhanceExperience={handleEnhanceExperience}
                  enhancingExpId={enhancingExpId}
                  sheetRef={sheetRef}
                />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg text-[13px] font-medium flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
