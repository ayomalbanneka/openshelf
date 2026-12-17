/** Browse filters live in the URL, so results are shareable and Back works. */
export interface BrowseParams {
  q?: string;
  type?: string;
  level?: string;
  curriculum?: string;
  category?: string;
  language?: string;
  subject?: string;
  year?: string;
  sort?: string;
  view?: string;
  page?: string;
}

export const FILTER_KEYS = [
  'level',
  'curriculum',
  'category',
  'language',
  'subject',
  'year',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type Filters = Partial<Record<FilterKey, string>>;

export const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most viewed' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'oldest', label: 'Oldest' },
];

export function browseHref(params: BrowseParams, changes: BrowseParams = {}, base = '/browse') {
  const merged: BrowseParams = { ...params, ...changes };
  // Changing anything but the page goes back to page 1.
  if (!('page' in changes)) delete merged.page;
  // Exam-only filters don't apply to other types.
  if (merged.type !== 'EXAM_PAPER') {
    delete merged.subject;
    delete merged.year;
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

export function activeFilterCount(params: BrowseParams) {
  return FILTER_KEYS.filter((k) => params[k]).length;
}

/** Exam paper years offered in the finder and filters, newest first. */
export function examYears(count = 20) {
  const now = new Date().getFullYear();
  return Array.from({ length: count }, (_, i) => String(now - i));
}
