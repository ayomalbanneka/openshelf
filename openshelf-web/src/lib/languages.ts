/*
 * Languages a resource can be in. A copy of openshelf-api/src/data/languages.js
 * (the API validates against that one); keep the two in step.
 */
export interface Language {
  code: string;
  /** English name. */
  name: string;
  /** The language's name for itself. */
  native: string;
  /** Listed first in pickers. */
  common: boolean;
  rtl: boolean;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', native: 'English', common: true, rtl: false },
  { code: 'si', name: 'Sinhala', native: 'සිංහල', common: true, rtl: false },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', common: true, rtl: false },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', common: true, rtl: false },
  { code: 'ar', name: 'Arabic', native: 'العربية', common: true, rtl: true },
  { code: 'fr', name: 'French', native: 'Français', common: true, rtl: false },
  { code: 'es', name: 'Spanish', native: 'Español', common: true, rtl: false },
  { code: 'zh', name: 'Chinese', native: '中文', common: true, rtl: false },
  {
    code: 'mul',
    name: 'Multiple languages',
    native: 'Multiple languages',
    common: true,
    rtl: false,
  },
  { code: 'af', name: 'Afrikaans', native: 'Afrikaans', common: false, rtl: false },
  { code: 'am', name: 'Amharic', native: 'አማርኛ', common: false, rtl: false },
  { code: 'az', name: 'Azerbaijani', native: 'Azərbaycanca', common: false, rtl: false },
  { code: 'bg', name: 'Bulgarian', native: 'Български', common: false, rtl: false },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', common: false, rtl: false },
  { code: 'ca', name: 'Catalan', native: 'Català', common: false, rtl: false },
  { code: 'cs', name: 'Czech', native: 'Čeština', common: false, rtl: false },
  { code: 'cy', name: 'Welsh', native: 'Cymraeg', common: false, rtl: false },
  { code: 'da', name: 'Danish', native: 'Dansk', common: false, rtl: false },
  { code: 'de', name: 'German', native: 'Deutsch', common: false, rtl: false },
  { code: 'dv', name: 'Dhivehi', native: 'ދިވެހި', common: false, rtl: true },
  { code: 'el', name: 'Greek', native: 'Ελληνικά', common: false, rtl: false },
  { code: 'et', name: 'Estonian', native: 'Eesti', common: false, rtl: false },
  { code: 'fa', name: 'Persian', native: 'فارسی', common: false, rtl: true },
  { code: 'fi', name: 'Finnish', native: 'Suomi', common: false, rtl: false },
  { code: 'fil', name: 'Filipino', native: 'Filipino', common: false, rtl: false },
  { code: 'ga', name: 'Irish', native: 'Gaeilge', common: false, rtl: false },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', common: false, rtl: false },
  { code: 'ha', name: 'Hausa', native: 'Hausa', common: false, rtl: false },
  { code: 'he', name: 'Hebrew', native: 'עברית', common: false, rtl: true },
  { code: 'hr', name: 'Croatian', native: 'Hrvatski', common: false, rtl: false },
  { code: 'hu', name: 'Hungarian', native: 'Magyar', common: false, rtl: false },
  { code: 'hy', name: 'Armenian', native: 'Հայերեն', common: false, rtl: false },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', common: false, rtl: false },
  { code: 'ig', name: 'Igbo', native: 'Igbo', common: false, rtl: false },
  { code: 'is', name: 'Icelandic', native: 'Íslenska', common: false, rtl: false },
  { code: 'it', name: 'Italian', native: 'Italiano', common: false, rtl: false },
  { code: 'ja', name: 'Japanese', native: '日本語', common: false, rtl: false },
  { code: 'ka', name: 'Georgian', native: 'ქართული', common: false, rtl: false },
  { code: 'kk', name: 'Kazakh', native: 'Қазақ тілі', common: false, rtl: false },
  { code: 'km', name: 'Khmer', native: 'ខ្មែរ', common: false, rtl: false },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', common: false, rtl: false },
  { code: 'ko', name: 'Korean', native: '한국어', common: false, rtl: false },
  { code: 'ku', name: 'Kurdish', native: 'Kurdî', common: false, rtl: false },
  { code: 'ky', name: 'Kyrgyz', native: 'Кыргызча', common: false, rtl: false },
  { code: 'la', name: 'Latin', native: 'Latina', common: false, rtl: false },
  { code: 'lo', name: 'Lao', native: 'ລາວ', common: false, rtl: false },
  { code: 'lt', name: 'Lithuanian', native: 'Lietuvių', common: false, rtl: false },
  { code: 'lv', name: 'Latvian', native: 'Latviešu', common: false, rtl: false },
  { code: 'mg', name: 'Malagasy', native: 'Malagasy', common: false, rtl: false },
  { code: 'mk', name: 'Macedonian', native: 'Македонски', common: false, rtl: false },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', common: false, rtl: false },
  { code: 'mn', name: 'Mongolian', native: 'Монгол', common: false, rtl: false },
  { code: 'mr', name: 'Marathi', native: 'मराठी', common: false, rtl: false },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu', common: false, rtl: false },
  { code: 'mt', name: 'Maltese', native: 'Malti', common: false, rtl: false },
  { code: 'my', name: 'Burmese', native: 'မြန်မာ', common: false, rtl: false },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', common: false, rtl: false },
  { code: 'nl', name: 'Dutch', native: 'Nederlands', common: false, rtl: false },
  { code: 'no', name: 'Norwegian', native: 'Norsk', common: false, rtl: false },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', common: false, rtl: false },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', common: false, rtl: false },
  { code: 'pi', name: 'Pali', native: 'Pāli', common: false, rtl: false },
  { code: 'pl', name: 'Polish', native: 'Polski', common: false, rtl: false },
  { code: 'ps', name: 'Pashto', native: 'پښتو', common: false, rtl: true },
  { code: 'pt', name: 'Portuguese', native: 'Português', common: false, rtl: false },
  { code: 'ro', name: 'Romanian', native: 'Română', common: false, rtl: false },
  { code: 'ru', name: 'Russian', native: 'Русский', common: false, rtl: false },
  { code: 'rw', name: 'Kinyarwanda', native: 'Ikinyarwanda', common: false, rtl: false },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', common: false, rtl: false },
  { code: 'sk', name: 'Slovak', native: 'Slovenčina', common: false, rtl: false },
  { code: 'sl', name: 'Slovenian', native: 'Slovenščina', common: false, rtl: false },
  { code: 'so', name: 'Somali', native: 'Soomaali', common: false, rtl: false },
  { code: 'sq', name: 'Albanian', native: 'Shqip', common: false, rtl: false },
  { code: 'sr', name: 'Serbian', native: 'Српски', common: false, rtl: false },
  { code: 'sv', name: 'Swedish', native: 'Svenska', common: false, rtl: false },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili', common: false, rtl: false },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', common: false, rtl: false },
  { code: 'th', name: 'Thai', native: 'ไทย', common: false, rtl: false },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', common: false, rtl: false },
  { code: 'uk', name: 'Ukrainian', native: 'Українська', common: false, rtl: false },
  { code: 'ur', name: 'Urdu', native: 'اردو', common: false, rtl: true },
  { code: 'uz', name: 'Uzbek', native: 'Oʻzbekcha', common: false, rtl: false },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', common: false, rtl: false },
  { code: 'xh', name: 'Xhosa', native: 'isiXhosa', common: false, rtl: false },
  { code: 'yo', name: 'Yoruba', native: 'Yorùbá', common: false, rtl: false },
  { code: 'zu', name: 'Zulu', native: 'isiZulu', common: false, rtl: false },
];

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function findLanguage(code?: string | null) {
  return code ? BY_CODE.get(code) : undefined;
}

/** English name, falling back to the upper-cased code for anything unknown. */
export function languageName(code?: string | null) {
  if (!code) return '';
  return BY_CODE.get(code)?.name ?? code.toUpperCase();
}

/** "Sinhala · සිංහල", or just the name when the two are the same. */
export function languageLabel(l: Language) {
  return l.native && l.native !== l.name ? `${l.name} · ${l.native}` : l.name;
}

export const COMMON_LANGUAGES = LANGUAGES.filter((l) => l.common);
export const OTHER_LANGUAGES = LANGUAGES.filter((l) => !l.common).sort((a, b) =>
  a.name.localeCompare(b.name)
);
