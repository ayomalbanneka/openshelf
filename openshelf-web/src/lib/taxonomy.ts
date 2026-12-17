/*
 * Levels, curricula and the subject tree, as served by GET /api/taxonomy.
 * The level list is also kept here so labels render without a fetch; it
 * mirrors LEVELS in openshelf-api/src/data/taxonomy.js.
 */

import { COUNTRY_NAMES } from './locale-data';

export type Locale = 'en' | 'si' | 'ta';
type Translations = Partial<Record<Exclude<Locale, 'en'>, string>> | null;

export type EducationLevel =
  | 'PRIMARY'
  | 'LOWER_SECONDARY'
  | 'UPPER_SECONDARY'
  | 'PRE_UNIVERSITY'
  | 'VOCATIONAL'
  | 'UNDERGRADUATE'
  | 'POSTGRADUATE'
  | 'GENERAL';

export interface Level {
  value: EducationLevel;
  name: string;
  hint: string;
  translations: Translations;
}

export const LEVELS: Level[] = [
  {
    value: 'PRIMARY',
    name: 'Primary school',
    hint: 'Grades 1–5',
    translations: { si: 'ප්‍රාථමික', ta: 'ஆரம்பக் கல்வி' },
  },
  {
    value: 'LOWER_SECONDARY',
    name: 'Lower secondary',
    hint: 'Grades 6–9',
    translations: { si: 'කනිෂ්ඨ ද්විතීයික', ta: 'கனிஷ்ட இடைநிலை' },
  },
  {
    value: 'UPPER_SECONDARY',
    name: 'O/L and equivalents',
    hint: 'Grades 10–11 · GCSE, IGCSE, O Level, Class 10',
    translations: { si: 'සා/පෙළ සහ සමාන', ta: 'சா/த மற்றும் அதற்கு இணையானவை' },
  },
  {
    value: 'PRE_UNIVERSITY',
    name: 'A/L and equivalents',
    hint: 'Grades 12–13 · A Level, IB Diploma, AP, Class 12',
    translations: { si: 'උ/පෙළ සහ සමාන', ta: 'உ/த மற்றும் அதற்கு இணையானவை' },
  },
  {
    value: 'VOCATIONAL',
    name: 'Diploma and vocational',
    hint: 'Certificates, diplomas, NVQ, HND',
    translations: { si: 'ඩිප්ලෝමා සහ වෘත්තීය', ta: 'டிப்ளோமா மற்றும் தொழிற்கல்வி' },
  },
  {
    value: 'UNDERGRADUATE',
    name: 'Undergraduate',
    hint: "Bachelor's degrees",
    translations: { si: 'උපාධි අපේක්ෂක', ta: 'இளநிலைப் பட்டப்படிப்பு' },
  },
  {
    value: 'POSTGRADUATE',
    name: 'Postgraduate',
    hint: "Master's and doctoral",
    translations: { si: 'පශ්චාත් උපාධි', ta: 'முதுநிலைப் பட்டப்படிப்பு' },
  },
  {
    value: 'GENERAL',
    name: 'General reading',
    hint: 'Not tied to a level',
    translations: { si: 'සාමාන්‍ය කියවීම', ta: 'பொது வாசிப்பு' },
  },
];

export interface Curriculum {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  awardingBody: string | null;
  country: string | null;
  region: string | null;
  levels: EducationLevel[];
  translations: Translations;
  subjectIds: string[];
}

export interface TaxonomyCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  iscedCode: string | null;
  aliases: string[];
  translations: Translations;
}

export interface Taxonomy {
  levels: Level[];
  curricula: Curriculum[];
  categories: TaxonomyCategory[];
}

/** What the browse filters need: no aliases or curriculum subject lists. */
export function forFilters(t: Taxonomy): Taxonomy {
  return {
    levels: t.levels,
    curricula: t.curricula.map((c) => ({ ...c, subjectIds: [] })),
    categories: t.categories.map((c) => ({ ...c, aliases: [] })),
  };
}

export const EMPTY_TAXONOMY: Taxonomy = { levels: LEVELS, curricula: [], categories: [] };

/** The name in the reader's interface language, or English. */
export function localName(
  item: { name: string; translations?: Translations },
  locale: Locale = 'en'
) {
  return (locale !== 'en' && item.translations?.[locale]) || item.name;
}

export function levelName(value?: string | null, locale: Locale = 'en') {
  const level = LEVELS.find((l) => l.value === value);
  return level ? localName(level, locale) : '';
}

export interface CategoryNode extends TaxonomyCategory {
  depth: number;
  children: CategoryNode[];
}

/** Turns the flat list into a tree, keeping the API's order. */
export function buildTree(categories: TaxonomyCategory[]): CategoryNode[] {
  const nodes = new Map<string, CategoryNode>(
    categories.map((c) => [c.id, { ...c, depth: 0, children: [] }])
  );
  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const setDepth = (list: CategoryNode[], depth: number) =>
    list.forEach((n) => {
      n.depth = depth;
      setDepth(n.children, depth + 1);
    });
  setDepth(roots, 0);
  return roots;
}

/** "Natural sciences… › Mathematics › Combined mathematics" for a category id or slug. */
export function categoryTrail(
  categories: TaxonomyCategory[],
  key: { id?: string; slug?: string },
  locale: Locale = 'en'
) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  let current = key.id ? byId.get(key.id) : categories.find((c) => c.slug === key.slug);
  const trail: string[] = [];
  while (current) {
    trail.unshift(localName(current, locale));
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return trail;
}

/** Does this category (or anything it's known as) match what someone typed? */
export function matchesQuery(c: TaxonomyCategory, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  // "maths" should find "Higher mathematics" too, so also try it without a plural s.
  const qs = q.length > 3 && q.endsWith('s') ? [q, q.slice(0, -1)] : [q];
  return [c.name, ...c.aliases, ...Object.values(c.translations ?? {})].some((s) =>
    qs.some((v) => s?.toLowerCase().includes(v))
  );
}

/** "Sri Lanka", "International", "West Africa"… in the interface language. */
export function curriculumPlace(
  c: Pick<Curriculum, 'country' | 'region'>,
  locale: Locale = 'en',
  regionLabel: (region: string) => string = (r) => r
) {
  if (c.country)
    return COUNTRY_NAMES[locale][c.country] ?? COUNTRY_NAMES.en[c.country] ?? c.country;
  return regionLabel(c.region ?? 'International');
}

/** Curricula grouped by where they're from: Sri Lanka, then international, then the rest A–Z. */
export function groupCurricula(
  curricula: Curriculum[],
  level?: string,
  locale: Locale = 'en',
  regionLabel?: (region: string) => string
) {
  const groups = new Map<string, { rank: number; list: Curriculum[] }>();
  for (const c of curricula) {
    if (level && !c.levels.includes(level as EducationLevel)) continue;
    const place = curriculumPlace(c, locale, regionLabel);
    const rank = c.country === 'LK' ? 0 : !c.country && c.region === 'International' ? 1 : 2;
    const group = groups.get(place) ?? { rank, list: [] };
    group.list.push(c);
    groups.set(place, group);
  }
  return [...groups.entries()]
    .sort(([a, x], [b, y]) => x.rank - y.rank || a.localeCompare(b, locale))
    .map(([place, g]) => [place, g.list] as const);
}
