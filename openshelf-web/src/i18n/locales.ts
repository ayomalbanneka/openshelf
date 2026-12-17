/** Interface languages. Resource languages are a separate, much longer list (lib/languages.ts). */
export const LOCALES = ['en', 'si', 'ta'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** Set by the language switcher; read on every request. */
export const LOCALE_COOKIE = 'NEXT_LOCALE';

/** Each language's name for itself, as shown in the switcher. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  si: 'සිංහල',
  ta: 'தமிழ்',
};

/** Two- or three-letter forms for tight spaces, in each language's own script. */
export const LOCALE_SHORT: Record<Locale, string> = {
  en: 'EN',
  si: 'සිං',
  ta: 'தமி',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}
