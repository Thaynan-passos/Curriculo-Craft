import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ALL_SECTIONS,
  ResumeDocument,
  generateSafeId,
  sanitizeResumeForFirestore,
} from '../types/resume';

const RESUMES_COLLECTION = 'resumes';
const GUEST_DRAFT_KEY = 'foliocv_guest_draft_v1';

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number') return ts;
  return Date.now();
}

export function subscribeUserResumes(
  ownerId: string,
  onChange: (resumes: ResumeDocument[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(collection(db, RESUMES_COLLECTION), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ResumeDocument[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: snap.id,
          ownerId: String(data.ownerId ?? ownerId),
          title: String(data.title ?? 'Currículo sem título'),
          personal: {
            fullName: String(data.personal?.fullName ?? ''),
            role: String(data.personal?.role ?? ''),
            email: String(data.personal?.email ?? ''),
            phone: String(data.personal?.phone ?? ''),
            location: String(data.personal?.location ?? ''),
            website: String(data.personal?.website ?? ''),
            linkedin: String(data.personal?.linkedin ?? ''),
            photoUrl: String(data.personal?.photoUrl ?? ''),
          },
          summary: String(data.summary ?? ''),
          experiences: Array.isArray(data.experiences) ? data.experiences : [],
          education: Array.isArray(data.education) ? data.education : [],
          skills: Array.isArray(data.skills) ? data.skills : [],
          projects: Array.isArray(data.projects) ? data.projects : [],
          languages: Array.isArray(data.languages) ? data.languages : [],
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          style: {
            template: data.style?.template ?? 'modern',
            accentColor: data.style?.accentColor ?? '#1D4ED8',
            fontPairing: data.style?.fontPairing ?? 'modern',
            showPhoto: Boolean(data.style?.showPhoto),
            sectionOrder:
              Array.isArray(data.style?.sectionOrder) && data.style.sectionOrder.length > 0
                ? data.style.sectionOrder
                : [...ALL_SECTIONS],
            hiddenSections: Array.isArray(data.style?.hiddenSections)
              ? data.style.hiddenSections
              : [],
          },
          sourceText: String(data.sourceText ?? ''),
          createdAt: timestampToMs(data.createdAt),
          updatedAt: timestampToMs(data.updatedAt),
        };
      });

      // Sort in memory to avoid requiring composite Firestore indexes
      items.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
      onChange(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, RESUMES_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    }
  );
}

export async function createCloudResume(
  resume: ResumeDocument,
  ownerId: string
): Promise<string> {
  const id = resume.id && /^[a-zA-Z0-9_-]{1,128}$/.test(resume.id) ? resume.id : generateSafeId('res');
  const path = `${RESUMES_COLLECTION}/${id}`;
  const payload = sanitizeResumeForFirestore(resume, ownerId);

  try {
    await setDoc(doc(db, RESUMES_COLLECTION, id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudResume(
  resume: ResumeDocument,
  ownerId: string
): Promise<void> {
  const path = `${RESUMES_COLLECTION}/${resume.id}`;
  const payload = sanitizeResumeForFirestore(resume, ownerId);

  // Exclude immutable ownerId / createdAt from update fields so affectedKeys().hasOnly passes cleanly
  const { ownerId: _ignoredOwner, ...mutableFields } = payload;

  try {
    await updateDoc(doc(db, RESUMES_COLLECTION, resume.id), {
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudResume(resumeId: string): Promise<void> {
  const path = `${RESUMES_COLLECTION}/${resumeId}`;
  try {
    await deleteDoc(doc(db, RESUMES_COLLECTION, resumeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function loadGuestDraft(): ResumeDocument | null {
  try {
    const raw = window.localStorage.getItem(GUEST_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ResumeDocument;
    if (!parsed || typeof parsed !== 'object' || !parsed.personal || !parsed.style) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveGuestDraft(resume: ResumeDocument): void {
  try {
    window.localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify(resume));
  } catch {
    // Ignore storage quota issues for temporary guest drafts
  }
}

export function clearGuestDraft(): void {
  try {
    window.localStorage.removeItem(GUEST_DRAFT_KEY);
  } catch {
    // Ignore
  }
}
