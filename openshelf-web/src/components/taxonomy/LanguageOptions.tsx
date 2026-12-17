import { useTranslations } from 'next-intl';
import { COMMON_LANGUAGES, OTHER_LANGUAGES, languageLabel } from '@/lib/languages';

/** <option>s for a language <select>: the usual few first, then the rest A–Z. */
export function LanguageOptions() {
  const t = useTranslations('browse');
  return (
    <>
      <optgroup label={t('commonLanguages')}>
        {COMMON_LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {languageLabel(l)}
          </option>
        ))}
      </optgroup>
      <optgroup label={t('allLanguages')}>
        {OTHER_LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {languageLabel(l)}
          </option>
        ))}
      </optgroup>
    </>
  );
}
