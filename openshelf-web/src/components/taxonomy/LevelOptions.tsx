import { useLocale } from 'next-intl';
import { LEVELS, localName, type Locale } from '@/lib/taxonomy';

/** <option>s for an education level <select>. */
export function LevelOptions() {
  const locale = useLocale() as Locale;
  return (
    <>
      {LEVELS.map((l) => (
        <option key={l.value} value={l.value}>
          {localName(l, locale)}
        </option>
      ))}
    </>
  );
}
