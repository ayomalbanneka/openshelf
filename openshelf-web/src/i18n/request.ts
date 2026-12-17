import { cookies, headers } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from './locales';
import en from '../../messages/en.json';

type Messages = Record<string, unknown>;

/** Untranslated keys fall back to English rather than showing the key. */
function withFallback(base: Messages, over: Messages): Messages {
  const out: Messages = { ...base };
  for (const [k, v] of Object.entries(over)) {
    const b = base[k];
    out[k] =
      v && typeof v === 'object' && b && typeof b === 'object'
        ? withFallback(b as Messages, v as Messages)
        : v;
  }
  return out;
}

/** The cookie wins; otherwise the browser's first Sinhala or Tamil preference; otherwise English. */
async function pickLocale(): Promise<Locale> {
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;
  const accept = (await headers()).get('accept-language') ?? '';
  const first = accept.split(',')[0]?.trim().slice(0, 2).toLowerCase();
  return isLocale(first) ? first : DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
  const locale = await pickLocale();
  const messages =
    locale === 'en'
      ? en
      : withFallback(en, (await import(`../../messages/${locale}.json`)).default);
  return { locale, messages, timeZone: 'UTC' };
});
