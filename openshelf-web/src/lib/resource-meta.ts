import {
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  Headphones,
  type LucideIcon,
} from 'lucide-react';
import type { ResourceType } from '@/types';

interface TypeMeta {
  label: string;
  plural: string;
  /** Short code for the catalogue line. */
  code: string;
  icon: LucideIcon;
  /** The primary action, named for what the person will do. */
  action: string;
  /** Tailwind classes that reference the type colour token. */
  text: string;
  bg: string;
  border: string;
}

export const TYPE_META: Record<ResourceType, TypeMeta> = {
  BOOK: {
    label: 'Book',
    plural: 'Books',
    code: 'BOOK',
    icon: BookOpen,
    action: 'Read',
    text: 'text-type-book',
    bg: 'bg-type-book',
    border: 'border-type-book',
  },
  COURSE: {
    label: 'Course',
    plural: 'Courses',
    code: 'COURSE',
    icon: GraduationCap,
    action: 'Start course',
    text: 'text-type-course',
    bg: 'bg-type-course',
    border: 'border-type-course',
  },
  EXAM_PAPER: {
    label: 'Exam paper',
    plural: 'Exam papers',
    code: 'EXAM',
    icon: ClipboardList,
    action: 'Open paper',
    text: 'text-type-exam',
    bg: 'bg-type-exam',
    border: 'border-type-exam',
  },
  DOCUMENT: {
    label: 'Document',
    plural: 'Documents',
    code: 'DOC',
    icon: FileText,
    action: 'Read',
    text: 'text-type-document',
    bg: 'bg-type-document',
    border: 'border-type-document',
  },
  AUDIO: {
    label: 'Audio',
    plural: 'Audio',
    code: 'AUDIO',
    icon: Headphones,
    action: 'Listen',
    text: 'text-type-audio',
    bg: 'bg-type-audio',
    border: 'border-type-audio',
  },
};

export const RESOURCE_TYPES = Object.keys(TYPE_META) as ResourceType[];

export function typeMeta(type: string): TypeMeta {
  return TYPE_META[type as ResourceType] ?? TYPE_META.DOCUMENT;
}

export const LANGUAGES: { value: string; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'si', label: 'Sinhala' },
  { value: 'ta', label: 'Tamil' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'es', label: 'Spanish' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ar', label: 'Arabic' },
];

export function languageName(code?: string) {
  if (!code) return '';
  return LANGUAGES.find((l) => l.value === code)?.label ?? code.toUpperCase();
}

export function formatBytes(bytes?: number | null) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds?: number | null) {
  if (!seconds) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
}

interface CatalogSource {
  type: string;
  language?: string;
  publicationYear?: number | null;
  pageCount?: number | null;
  duration?: number | null;
  fileSize?: number | null;
  examPaper?: { year?: number; grade?: string | null } | null;
}

/** The parts of the catalogue line: BOOK · EN · 2019 · 312 pp · 4.2 MB */
export function catalogParts(r: CatalogSource, { size = true }: { size?: boolean } = {}) {
  const meta = typeMeta(r.type);
  const parts: { text: string; label: string }[] = [{ text: meta.code, label: meta.label }];
  if (r.language) parts.push({ text: r.language.toUpperCase(), label: languageName(r.language) });
  if (r.examPaper?.grade)
    parts.push({ text: r.examPaper.grade, label: `Grade ${r.examPaper.grade}` });
  const year = r.examPaper?.year ?? r.publicationYear;
  if (year) parts.push({ text: String(year), label: String(year) });
  if (r.pageCount) parts.push({ text: `${r.pageCount} pp`, label: `${r.pageCount} pages` });
  else if (r.duration)
    parts.push({ text: formatDuration(r.duration), label: formatDuration(r.duration) });
  if (size && r.fileSize)
    parts.push({ text: formatBytes(r.fileSize), label: formatBytes(r.fileSize) });
  return parts;
}

const STORAGE = process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:9000/openshelf';

/** next/image only optimises images from our storage host; anything else is passed through. */
export function isOptimisableImage(url: string) {
  return url.startsWith(STORAGE.replace(/\/$/, '') + '/');
}
