export type TemplateId = 'classic' | 'modern' | 'ats' | 'creative';

export type FontPairingId = 'editorial' | 'modern' | 'ats' | 'author';

export type SectionKey =
  | 'summary'
  | 'experiences'
  | 'education'
  | 'skills'
  | 'projects'
  | 'languages'
  | 'certifications';

export const ALL_SECTIONS: SectionKey[] = [
  'summary',
  'experiences',
  'education',
  'skills',
  'projects',
  'languages',
  'certifications',
];

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: 'Resumo Profissional',
  experiences: 'Experiência Profissional',
  education: 'Formação Acadêmica',
  skills: 'Competências',
  projects: 'Projetos de Destaque',
  languages: 'Idiomas',
  certifications: 'Certificações',
};

export interface PersonalInfo {
  fullName: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  photoUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  link: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeStyle {
  template: TemplateId;
  accentColor: string;
  fontPairing: FontPairingId;
  showPhoto: boolean;
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
}

export interface ResumeDocument {
  id: string;
  ownerId: string;
  title: string;
  personal: PersonalInfo;
  summary: string;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  languages: LanguageItem[];
  certifications: CertificationItem[];
  style: ResumeStyle;
  sourceText: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface ImpactPhrase {
  id: string;
  text: string;
  category: string;
  usage: 'summary' | 'bullet';
}

// Blueprint-synchronized volumetric limits
export const RESUME_LIMITS = {
  TITLE_MAX: 120,
  FULL_NAME_MAX: 120,
  ROLE_MAX: 120,
  EMAIL_MAX: 120,
  PHONE_MAX: 40,
  LOCATION_MAX: 120,
  WEBSITE_MAX: 200,
  LINKEDIN_MAX: 200,
  PHOTO_URL_MAX: 180000,
  SUMMARY_MAX: 2000,
  EXPERIENCES_MAX: 15,
  EDUCATION_MAX: 10,
  SKILLS_MAX: 30,
  SKILL_TEXT_MAX: 80,
  PROJECTS_MAX: 10,
  LANGUAGES_MAX: 10,
  CERTIFICATIONS_MAX: 15,
  SOURCE_TEXT_MAX: 15000,
  ACCENT_HEX_PATTERN: /^#[0-9a-fA-F]{6}$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]{1,128}$/,
} as const;

export const FONT_PAIRINGS: Record<
  FontPairingId,
  { label: string; description: string; headingFont: string; bodyFont: string }
> = {
  editorial: {
    label: 'Editorial Clássico',
    description: 'Playfair Display + Plus Jakarta Sans',
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  modern: {
    label: 'Moderno Geométrico',
    description: 'Plus Jakarta Sans + DM Sans',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
  },
  ats: {
    label: 'Técnico ATS',
    description: 'Manrope + Public Sans',
    headingFont: "'Manrope', system-ui, sans-serif",
    bodyFont: "'Public Sans', system-ui, sans-serif",
  },
  author: {
    label: 'Autoral Contemporâneo',
    description: 'Fraunces + DM Sans',
    headingFont: "'Fraunces', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
  },
};

export const TEMPLATE_META: Record<
  TemplateId,
  { name: string; subtitle: string; idealFor: string }
> = {
  classic: {
    name: 'Clássico Executivo',
    subtitle: 'Coluna única com hierarquia editorial sóbria',
    idealFor: 'Diretoria, Finanças, Jurídico e Corporativo',
  },
  modern: {
    name: 'Moderno em Duas Colunas',
    subtitle: 'Barra lateral de síntese + trilha principal de experiências',
    idealFor: 'Tecnologia, Produto, Negócios e Gestão',
  },
  ats: {
    name: 'Minimalista ATS',
    subtitle: 'Estrutura linear pura otimizada para filtros automáticos',
    idealFor: 'Processos seletivos corporativos e engenharia',
  },
  creative: {
    name: 'Criativo Editorial',
    subtitle: 'Cabeçalho de alto contraste com blocos assimétricos limpos',
    idealFor: 'Design, Marketing, Comunicação e Liderança Criativa',
  },
};

export const ACCENT_PRESETS = [
  { name: 'Cobalto', hex: '#1D4ED8' },
  { name: 'Grafite', hex: '#1E293B' },
  { name: 'Esmeralda', hex: '#047857' },
  { name: 'Bordô', hex: '#9F1239' },
  { name: 'Petróleo', hex: '#0F766E' },
  { name: 'Âmbar Escuro', hex: '#B45309' },
];

export function generateSafeId(prefix = 'item'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

const VALID_SECTIONS = new Set<SectionKey>(ALL_SECTIONS);
const VALID_TEMPLATES = new Set<TemplateId>(['classic', 'modern', 'ats', 'creative']);
const VALID_FONTS = new Set<FontPairingId>(['editorial', 'modern', 'ats', 'author']);

function clampString(val: unknown, max: number): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, max);
}

export function sanitizeResumeForFirestore(doc: ResumeDocument, ownerId: string) {
  const cleanSectionOrder = doc.style.sectionOrder.filter((s) => VALID_SECTIONS.has(s));
  for (const s of ALL_SECTIONS) {
    if (!cleanSectionOrder.includes(s)) cleanSectionOrder.push(s);
  }
  const cleanHidden = doc.style.hiddenSections.filter((s) => VALID_SECTIONS.has(s));

  const accentColor = RESUME_LIMITS.ACCENT_HEX_PATTERN.test(doc.style.accentColor)
    ? doc.style.accentColor
    : '#1D4ED8';

  const template: TemplateId = VALID_TEMPLATES.has(doc.style.template) ? doc.style.template : 'modern';
  const fontPairing: FontPairingId = VALID_FONTS.has(doc.style.fontPairing)
    ? doc.style.fontPairing
    : 'modern';

  const title = clampString(doc.title.trim() || 'Currículo sem título', RESUME_LIMITS.TITLE_MAX);

  return {
    ownerId: clampString(ownerId, 128),
    title,
    personal: {
      fullName: clampString(doc.personal.fullName, RESUME_LIMITS.FULL_NAME_MAX),
      role: clampString(doc.personal.role, RESUME_LIMITS.ROLE_MAX),
      email: clampString(doc.personal.email, RESUME_LIMITS.EMAIL_MAX),
      phone: clampString(doc.personal.phone, RESUME_LIMITS.PHONE_MAX),
      location: clampString(doc.personal.location, RESUME_LIMITS.LOCATION_MAX),
      website: clampString(doc.personal.website, RESUME_LIMITS.WEBSITE_MAX),
      linkedin: clampString(doc.personal.linkedin, RESUME_LIMITS.LINKEDIN_MAX),
      photoUrl: clampString(doc.personal.photoUrl, RESUME_LIMITS.PHOTO_URL_MAX),
    },
    summary: clampString(doc.summary, RESUME_LIMITS.SUMMARY_MAX),
    experiences: (doc.experiences || []).slice(0, RESUME_LIMITS.EXPERIENCES_MAX).map((exp) => ({
      id: clampString(exp.id || generateSafeId('exp'), 64),
      role: clampString(exp.role, 120),
      company: clampString(exp.company, 120),
      location: clampString(exp.location, 100),
      period: clampString(exp.period, 80),
      bullets: (exp.bullets || []).slice(0, 8).map((b) => clampString(b, 450)),
    })),
    education: (doc.education || []).slice(0, RESUME_LIMITS.EDUCATION_MAX).map((ed) => ({
      id: clampString(ed.id || generateSafeId('edu'), 64),
      degree: clampString(ed.degree, 140),
      institution: clampString(ed.institution, 140),
      period: clampString(ed.period, 80),
      details: clampString(ed.details, 300),
    })),
    skills: (doc.skills || [])
      .map((s) => clampString(s.trim(), RESUME_LIMITS.SKILL_TEXT_MAX))
      .filter(Boolean)
      .slice(0, RESUME_LIMITS.SKILLS_MAX),
    projects: (doc.projects || []).slice(0, RESUME_LIMITS.PROJECTS_MAX).map((p) => ({
      id: clampString(p.id || generateSafeId('prj'), 64),
      name: clampString(p.name, 120),
      description: clampString(p.description, 400),
      link: clampString(p.link, 200),
    })),
    languages: (doc.languages || []).slice(0, RESUME_LIMITS.LANGUAGES_MAX).map((l) => ({
      id: clampString(l.id || generateSafeId('lng'), 64),
      name: clampString(l.name, 60),
      level: clampString(l.level, 60),
    })),
    certifications: (doc.certifications || []).slice(0, RESUME_LIMITS.CERTIFICATIONS_MAX).map((c) => ({
      id: clampString(c.id || generateSafeId('crt'), 64),
      name: clampString(c.name, 140),
      issuer: clampString(c.issuer, 120),
      year: clampString(c.year, 24),
    })),
    style: {
      template,
      accentColor,
      fontPairing,
      showPhoto: Boolean(doc.style.showPhoto),
      sectionOrder: cleanSectionOrder.slice(0, 8),
      hiddenSections: cleanHidden.slice(0, 8),
    },
    sourceText: clampString(doc.sourceText, RESUME_LIMITS.SOURCE_TEXT_MAX),
  };
}
