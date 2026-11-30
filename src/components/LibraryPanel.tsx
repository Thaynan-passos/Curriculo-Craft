import React, { useMemo, useState } from 'react';
import {
  Cloud,
  Copy,
  FilePlus2,
  FileText,
  Loader2,
  LogIn,
  LogOut,
  Search,
  Trash2,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseContext';
import { ResumeDocument, TEMPLATE_META } from '../types/resume';

interface LibraryPanelProps {
  resumes: ResumeDocument[];
  activeResumeId: string;
  loadingCloud: boolean;
  onSelectResume: (resume: ResumeDocument) => void;
  onCreateNew: (mode: 'blank' | 'sample') => Promise<void>;
  onDuplicateResume: (resume: ResumeDocument) => Promise<void>;
  onDeleteResume: (resumeId: string) => Promise<void>;
}

function formatDatePt(ms?: number): string {
  if (!ms) return 'Agora';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export function LibraryPanel({
  resumes,
  activeResumeId,
  loadingCloud,
  onSelectResume,
  onCreateNew,
  onDuplicateResume,
  onDeleteResume,
}: LibraryPanelProps) {
  const { user, authLoading, authError, signInWithGoogle, logout } = useFirebaseAuth();
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const filteredResumes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return resumes;
    return resumes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.personal.fullName.toLowerCase().includes(q) ||
        r.personal.role.toLowerCase().includes(q)
    );
  }, [resumes, search]);

  const handleCreate = async (mode: 'blank' | 'sample') => {
    setBusyAction(mode);
    try {
      await onCreateNew(mode);
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyAction(`del:${id}`);
    try {
      await onDeleteResume(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Cloud Account Card */}
      <section className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
        {user ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Usuário'}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-sm font-semibold shrink-0">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-slate-900 truncate">
                  {user.displayName || 'Conta Google'}
                </div>
                <div className="text-[11.5px] text-slate-500 truncate">{user.email}</div>
              </div>
            </div>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-[12px] font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <Cloud className="w-4 h-4 text-[#1d4ed8] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-[13.5px] font-semibold text-slate-900">
                  Salve seus currículos na nuvem
                </h3>
                <p className="text-[12px] text-slate-600 mt-0.5 leading-relaxed">
                  Entre com sua conta Google para criar várias versões e acessar seus currículos em
                  qualquer dispositivo. Seu rascunho atual será salvo automaticamente.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signInWithGoogle()}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 text-white text-[13px] font-medium transition-colors whitespace-nowrap"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              Entrar com Google
            </button>
          </div>
        )}

        {authError && (
          <p role="alert" className="text-[12px] text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
            {authError}
          </p>
        )}
      </section>

      {/* Actions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-slate-900">
            {user ? 'Currículos na nuvem' : 'Rascunho atual'}
          </h2>
          <span className="text-[12px] text-slate-500 font-mono-tabular">
            {resumes.length} {resumes.length === 1 ? 'documento' : 'documentos'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void handleCreate('blank')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-medium text-slate-800 transition-colors whitespace-nowrap"
          >
            {busyAction === 'blank' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FilePlus2 className="w-3.5 h-3.5" />
            )}
            Novo em branco
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void handleCreate('sample')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-medium text-slate-800 transition-colors whitespace-nowrap"
          >
            {busyAction === 'sample' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            Modelo preenchido
          </button>
        </div>

        {resumes.length > 2 && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar currículos..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
        )}
      </section>

      {/* Resume List */}
      <section className="space-y-2">
        {loadingCloud ? (
          <div className="space-y-2">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="h-[74px] rounded-lg border border-slate-200 bg-slate-50 animate-pulse"
              />
            ))}
          </div>
        ) : filteredResumes.length === 0 ? (
          <div className="p-6 rounded-lg border border-dashed border-slate-300 text-center space-y-2">
            <p className="text-[13px] font-medium text-slate-700">Nenhum currículo encontrado</p>
            <p className="text-[12px] text-slate-500">
              Crie um novo documento ou limpe a busca para visualizar seus arquivos salvos.
            </p>
          </div>
        ) : (
          filteredResumes.map((item) => {
            const isActive = item.id === activeResumeId;
            const isConfirming = confirmDeleteId === item.id;
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-lg border transition-colors ${
                  isActive
                    ? 'border-[#1d4ed8] bg-blue-50/35'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectResume(item)}
                  className="w-full text-left block"
                >
                  <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                    {item.title || 'Currículo sem título'}
                  </div>
                  <div className="text-[12px] text-slate-600 truncate mt-0.5">
                    {item.personal.fullName || 'Sem nome'}
                    {item.personal.role ? ` · ${item.personal.role}` : ''}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5 font-mono-tabular">
                    <span>{TEMPLATE_META[item.style.template]?.name || 'Moderno'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDatePt(item.updatedAt)}</span>
                  </div>
                </button>

                {user && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    {isConfirming ? (
                      <div className="flex items-center gap-2 w-full justify-between text-[11.5px]">
                        <span className="text-red-700 font-medium">Excluir este currículo?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={busyAction === `del:${item.id}`}
                            onClick={() => void handleDelete(item.id)}
                            className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-medium"
                          >
                            Confirmar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => void onDuplicateResume(item)}
                          className="inline-flex items-center gap-1 text-[11.5px] text-slate-600 hover:text-slate-900"
                        >
                          <Copy className="w-3 h-3" />
                          Duplicar
                        </button>
                        {resumes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex items-center gap-1 text-[11.5px] text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3 h-3" />
                            Excluir
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
