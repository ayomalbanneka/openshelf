import { useLocale, useTranslations } from 'next-intl';
import { groupCurricula, localName, type Curriculum, type Locale } from '@/lib/taxonomy';

/** <option>s for a curriculum or exam <select>, grouped by country. */
export function CurriculumOptions({
  curricula,
  level,
  valueKey,
}: {
  curricula: Curriculum[];
  /** Only list curricula offered at this level. */
  level?: string;
  valueKey: 'id' | 'slug';
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('regions');
  const region = (r: string) => (t.has(r) ? t(r) : r);
  return (
    <>
      {groupCurricula(curricula, level, locale, region).map(([place, list]) => (
        <optgroup key={place} label={place}>
          {list.map((c) => (
            <option key={c.id} value={c[valueKey]}>
              {localName(c, locale)}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
