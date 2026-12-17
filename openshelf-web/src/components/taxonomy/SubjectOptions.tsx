import { useLocale, useTranslations } from 'next-intl';
import {
  buildTree,
  localName,
  matchesQuery,
  type CategoryNode,
  type Curriculum,
  type Locale,
  type TaxonomyCategory,
} from '@/lib/taxonomy';

// Options can't nest, so subjects sit under their field with an em-space indent.
const INDENT = '\u2003';

/**
 * <option>s for a subject <select>, one <optgroup> per broad field.
 * With a curriculum, its subjects come first in their own group.
 */
export function SubjectOptions({
  categories,
  valueKey,
  query = '',
  curriculum,
  includeRoots = false,
  keep,
}: {
  categories: TaxonomyCategory[];
  valueKey: 'id' | 'slug';
  /** Narrow the list to names and aliases containing this. */
  query?: string;
  curriculum?: Curriculum;
  /** Offer each broad field as a choice ("All of Health and welfare"), for filters. */
  includeRoots?: boolean;
  /** The current value: always listed, so narrowing never hides the selection. */
  keep?: string;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('browse');
  const roots = buildTree(categories);
  const hit = (c: TaxonomyCategory) => (keep && c[valueKey] === keep) || matchesQuery(c, query);
  const name = (c: TaxonomyCategory) => localName(c, locale);
  const value = (c: TaxonomyCategory) => c[valueKey];

  const pinned = curriculum
    ? categories
        .filter((c) => curriculum.subjectIds.includes(c.id) && hit(c))
        .sort((a, b) => name(a).localeCompare(name(b)))
    : [];

  const leaves: CategoryNode[] = [];
  const groups = roots.flatMap((root) => {
    if (root.children.length === 0) {
      if (hit(root)) leaves.push(root);
      return [];
    }
    // A broad-field name match ("math" in "…mathematics and statistics") lists the whole
    // field only when nothing more specific inside it matched.
    const rowsFor = (cascade: boolean) =>
      root.children.flatMap((field) => {
        const fieldHit = cascade || matchesQuery(field, query);
        const subjects = field.children.filter((s) => fieldHit || hit(s));
        if (!fieldHit && !hit(field) && subjects.length === 0) return [];
        return [
          <option key={field.id} value={value(field)}>
            {name(field)}
          </option>,
          ...subjects.map((s) => (
            <option key={s.id} value={value(s)}>
              {INDENT + name(s)}
            </option>
          )),
        ];
      });
    let rows = rowsFor(false);
    if (rows.length === 0 && query && matchesQuery(root, query)) rows = rowsFor(true);
    if (rows.length === 0 && !(includeRoots && hit(root))) return [];
    return [
      <optgroup key={root.id} label={name(root)}>
        {includeRoots && <option value={value(root)}>{t('allOf', { name: name(root) })}</option>}
        {rows}
      </optgroup>,
    ];
  });

  return (
    <>
      {pinned.length > 0 && curriculum && (
        <optgroup label={t('subjectsOf', { name: localName(curriculum, locale) })}>
          {pinned.map((c) => (
            <option key={`pin-${c.id}`} value={value(c)}>
              {name(c)}
            </option>
          ))}
        </optgroup>
      )}
      {groups}
      {leaves.length > 0 && (
        <optgroup label={t('other')}>
          {leaves.map((c) => (
            <option key={c.id} value={value(c)}>
              {name(c)}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );
}
