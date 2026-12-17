/*
 * Country and month names for the interface languages, from CLDR (as shipped
 * with Node's ICU). Browsers don't all carry Sinhala locale data, so formatting
 * these with Intl on the client could disagree with the server.
 * Sinhala months use the everyday Gregorian abbreviations rather than CLDR's
 * traditional names (දුරුතු, නවම්…), which read as the lunar calendar. Generated for
 * the countries in the curriculum list; add a row when a curriculum's country is new.
 */
import type { Locale } from './taxonomy';

export const COUNTRY_NAMES: Record<Locale, Record<string, string>> = {
  en: {
    AU: 'Australia',
    BD: 'Bangladesh',
    CN: 'China',
    DE: 'Germany',
    FR: 'France',
    GB: 'United Kingdom',
    IN: 'India',
    JP: 'Japan',
    KE: 'Kenya',
    KR: 'South Korea',
    LK: 'Sri Lanka',
    MY: 'Malaysia',
    NP: 'Nepal',
    NZ: 'New Zealand',
    PK: 'Pakistan',
    SG: 'Singapore',
    TZ: 'Tanzania',
    UG: 'Uganda',
    US: 'United States',
    ZA: 'South Africa',
  },
  si: {
    AU: 'ඕස්ට්‍රේලියාව',
    BD: 'බංග්ලාදේශය',
    CN: 'චීනය',
    DE: 'ජර්මනිය',
    FR: 'ප්‍රංශය',
    GB: 'එක්සත් රාජධානිය',
    IN: 'ඉන්දියාව',
    JP: 'ජපානය',
    KE: 'කෙන්යාව',
    KR: 'දකුණු කොරියාව',
    LK: 'ශ්‍රී ලංකාව',
    MY: 'මැලේසියාව',
    NP: 'නේපාලය',
    NZ: 'නවසීලන්තය',
    PK: 'පාකිස්තානය',
    SG: 'සිංගප්පූරුව',
    TZ: 'ටැන්සානියාව',
    UG: 'උගන්ඩාව',
    US: 'එක්සත් ජනපදය',
    ZA: 'දකුණු අප්‍රිකාව',
  },
  ta: {
    AU: 'ஆஸ்திரேலியா',
    BD: 'பங்களாதேஷ்',
    CN: 'சீனா',
    DE: 'ஜெர்மனி',
    FR: 'பிரான்ஸ்',
    GB: 'யுனைடெட் கிங்டம்',
    IN: 'இந்தியா',
    JP: 'ஜப்பான்',
    KE: 'கென்யா',
    KR: 'தென் கொரியா',
    LK: 'இலங்கை',
    MY: 'மலேசியா',
    NP: 'நேபாளம்',
    NZ: 'நியூசிலாந்து',
    PK: 'பாகிஸ்தான்',
    SG: 'சிங்கப்பூர்',
    TZ: 'தான்சானியா',
    UG: 'உகாண்டா',
    US: 'அமெரிக்கா',
    ZA: 'தென் ஆப்பிரிக்கா',
  },
};

export const MONTHS_SHORT: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
  si: [
    'ජන.',
    'පෙබ.',
    'මාර්තු',
    'අප්‍රේල්',
    'මැයි',
    'ජූනි',
    'ජූලි',
    'අගෝ.',
    'සැප්.',
    'ඔක්.',
    'නොවැ.',
    'දෙසැ.',
  ],
  ta: [
    'ஜன.',
    'பிப்.',
    'மார்.',
    'ஏப்.',
    'மே',
    'ஜூன்',
    'ஜூலை',
    'ஆக.',
    'செப்.',
    'அக்.',
    'நவ.',
    'டிச.',
  ],
};

/** "17 Dec 2026" in the interface language, the same on server and client. */
export function formatDate(iso: string, locale: Locale = 'en') {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = MONTHS_SHORT[locale][d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return locale === 'si' ? `${year} ${month} ${day}` : `${day} ${month} ${year}`;
}
