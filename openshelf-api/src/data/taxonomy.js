/*
 * OpenShelf's subject taxonomy: education levels, curricula and exams, and a
 * subject tree. The seed script (prisma/seed-taxonomy.js) writes it to the
 * database, and GET /api/taxonomy serves it.
 *
 * Sources and decisions
 * ─────────────────────
 * Levels follow ISCED 2011 (UNESCO, OECD, Eurostat), with level 3 split in two
 * because students search by the exam they sit: O/L-type (grades 10-11) and
 * A/L-type (grades 12-13).
 *
 * The subject tree follows ISCED-F 2013, UNESCO's fields of education and
 * training: 11 broad fields (2-digit codes) and 80 detailed fields (4-digit
 * codes). The 29 narrow fields are kept as codes only, so the tree stays three
 * levels deep: broad field, detailed field, subject. Under each detailed field
 * are the subjects students actually look for, school and university.
 * Codes ending in 0 ("…0", e.g. 0500) are ISCED's "not further defined", used
 * for general subjects that span a broad field, such as school Science.
 *
 * Sri Lankan GCE O/L and A/L subject lists come from the Department of
 * Examinations' subject groups as published by schools and study guides. They
 * differ slightly year to year (and the O/L is being reformed from 2026), so
 * the mapping is a starting point that admins can edit.
 *
 * Sinhala (si) and Tamil (ta) names are given for the levels, the broad
 * fields and the Sri Lankan school subjects. They should be checked by a
 * native speaker before launch. Anything without a translation shows in
 * English.
 */

/* ── Education levels ─────────────────────────────────────────────────── */

import { NAME_TRANSLATIONS } from './taxonomy-i18n.js';

export const LEVELS = [
  {
    value: 'PRIMARY',
    isced: '1',
    name: 'Primary school',
    hint: 'Grades 1–5',
    si: 'ප්‍රාථමික',
    ta: 'ஆரம்பக் கல்வி',
  },
  {
    value: 'LOWER_SECONDARY',
    isced: '2',
    name: 'Lower secondary',
    hint: 'Grades 6–9',
    si: 'කනිෂ්ඨ ද්විතීයික',
    ta: 'கனிஷ்ட இடைநிலை',
  },
  {
    value: 'UPPER_SECONDARY',
    isced: '3',
    name: 'O/L and equivalents',
    hint: 'Grades 10–11 · GCSE, IGCSE, O Level, Class 10',
    si: 'සා/පෙළ සහ සමාන',
    ta: 'சா/த மற்றும் அதற்கு இணையானவை',
  },
  {
    value: 'PRE_UNIVERSITY',
    isced: '3',
    name: 'A/L and equivalents',
    hint: 'Grades 12–13 · A Level, IB Diploma, AP, Class 12',
    si: 'උ/පෙළ සහ සමාන',
    ta: 'உ/த மற்றும் அதற்கு இணையானவை',
  },
  {
    value: 'VOCATIONAL',
    isced: '4–5',
    name: 'Diploma and vocational',
    hint: 'Certificates, diplomas, NVQ, HND',
    si: 'ඩිප්ලෝමා සහ වෘත්තීය',
    ta: 'டிப்ளோமா மற்றும் தொழிற்கல்வி',
  },
  {
    value: 'UNDERGRADUATE',
    isced: '6',
    name: 'Undergraduate',
    hint: "Bachelor's degrees",
    si: 'උපාධි අපේක්ෂක',
    ta: 'இளநிலைப் பட்டப்படிப்பு',
  },
  {
    value: 'POSTGRADUATE',
    isced: '7–8',
    name: 'Postgraduate',
    hint: "Master's and doctoral",
    si: 'පශ්චාත් උපාධි',
    ta: 'முதுநிலைப் பட்டப்படிப்பு',
  },
  {
    value: 'GENERAL',
    isced: null,
    name: 'General reading',
    hint: 'Not tied to a level',
    si: 'සාමාන්‍ය කියවීම',
    ta: 'பொது வாசிப்பு',
  },
];

export const LEVEL_VALUES = LEVELS.map((l) => l.value);

/* ── Curricula and exams ──────────────────────────────────────────────── */
// country: ISO 3166-1 alpha-2, or null for international ones (region says where).

const SCHOOL = ['UPPER_SECONDARY', 'PRE_UNIVERSITY'];

export const CURRICULA = [
  // Sri Lanka
  {
    slug: 'lk-gce-ol',
    name: 'GCE Ordinary Level (O/L)',
    shortName: 'O/L',
    body: 'Department of Examinations, Sri Lanka',
    country: 'LK',
    levels: ['UPPER_SECONDARY'],
    si: 'අ.පො.ස. සාමාන්‍ය පෙළ',
    ta: 'க.பொ.த. சாதாரண தரம்',
  },
  {
    slug: 'lk-gce-al',
    name: 'GCE Advanced Level (A/L)',
    shortName: 'A/L',
    body: 'Department of Examinations, Sri Lanka',
    country: 'LK',
    levels: ['PRE_UNIVERSITY'],
    si: 'අ.පො.ස. උසස් පෙළ',
    ta: 'க.பொ.த. உயர் தரம்',
  },
  {
    slug: 'lk-grade-5-scholarship',
    name: 'Grade 5 Scholarship Examination',
    shortName: 'Grade 5 Scholarship',
    body: 'Department of Examinations, Sri Lanka',
    country: 'LK',
    levels: ['PRIMARY'],
    si: '5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාගය',
    ta: 'தரம் 5 புலமைப்பரிசில் பரீட்சை',
  },
  {
    slug: 'lk-national-curriculum',
    name: 'Sri Lanka national curriculum (school term tests)',
    shortName: 'Term tests',
    body: 'National Institute of Education, Sri Lanka',
    country: 'LK',
    levels: ['PRIMARY', 'LOWER_SECONDARY', 'UPPER_SECONDARY', 'PRE_UNIVERSITY'],
    si: 'ජාතික විෂයමාලාව (වාර විභාග)',
    ta: 'தேசிய பாடத்திட்டம் (தவணைப் பரீட்சைகள்)',
  },

  // International school qualifications
  {
    slug: 'cambridge-igcse',
    name: 'Cambridge IGCSE',
    shortName: 'IGCSE',
    body: 'Cambridge University Press & Assessment',
    region: 'International',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'cambridge-o-level',
    name: 'Cambridge O Level',
    shortName: 'Cambridge O Level',
    body: 'Cambridge University Press & Assessment',
    region: 'International',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'cambridge-as-a-level',
    name: 'Cambridge International AS & A Level',
    shortName: 'Cambridge A Level',
    body: 'Cambridge University Press & Assessment',
    region: 'International',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'edexcel-international-gcse',
    name: 'Pearson Edexcel International GCSE',
    shortName: 'Edexcel IGCSE',
    body: 'Pearson',
    region: 'International',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'edexcel-international-a-level',
    name: 'Pearson Edexcel International Advanced Level',
    shortName: 'Edexcel IAL',
    body: 'Pearson',
    region: 'International',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'ib-pyp',
    name: 'IB Primary Years Programme',
    shortName: 'IB PYP',
    body: 'International Baccalaureate',
    region: 'International',
    levels: ['PRIMARY'],
  },
  {
    slug: 'ib-myp',
    name: 'IB Middle Years Programme',
    shortName: 'IB MYP',
    body: 'International Baccalaureate',
    region: 'International',
    levels: ['LOWER_SECONDARY', 'UPPER_SECONDARY'],
  },
  {
    slug: 'ib-diploma',
    name: 'IB Diploma Programme',
    shortName: 'IB DP',
    body: 'International Baccalaureate',
    region: 'International',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'european-baccalaureate',
    name: 'European Baccalaureate',
    shortName: 'EB',
    body: 'Schola Europaea',
    region: 'Europe',
    levels: ['PRE_UNIVERSITY'],
  },

  // United Kingdom
  {
    slug: 'uk-gcse',
    name: 'GCSE (England, Wales, Northern Ireland)',
    shortName: 'GCSE',
    body: 'AQA, OCR, Pearson Edexcel, WJEC/Eduqas, CCEA',
    country: 'GB',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'uk-a-level',
    name: 'A Level (UK)',
    shortName: 'A Level',
    body: 'AQA, OCR, Pearson Edexcel, WJEC/Eduqas, CCEA',
    country: 'GB',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'sqa-highers',
    name: 'SQA Highers and Advanced Highers (Scotland)',
    shortName: 'Highers',
    body: 'Scottish Qualifications Authority',
    country: 'GB',
    levels: ['PRE_UNIVERSITY'],
  },

  // United States and admissions tests
  {
    slug: 'ap',
    name: 'Advanced Placement (AP)',
    shortName: 'AP',
    body: 'College Board',
    country: 'US',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'sat',
    name: 'SAT',
    shortName: 'SAT',
    body: 'College Board',
    country: 'US',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'act',
    name: 'ACT',
    shortName: 'ACT',
    body: 'ACT',
    country: 'US',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'gre',
    name: 'GRE General Test',
    shortName: 'GRE',
    body: 'ETS',
    region: 'International',
    levels: ['POSTGRADUATE'],
  },
  {
    slug: 'gmat',
    name: 'GMAT',
    shortName: 'GMAT',
    body: 'GMAC',
    region: 'International',
    levels: ['POSTGRADUATE'],
  },
  {
    slug: 'ielts',
    name: 'IELTS',
    shortName: 'IELTS',
    body: 'British Council, IDP, Cambridge',
    region: 'International',
    levels: ['PRE_UNIVERSITY', 'UNDERGRADUATE', 'POSTGRADUATE'],
  },
  {
    slug: 'toefl',
    name: 'TOEFL iBT',
    shortName: 'TOEFL',
    body: 'ETS',
    region: 'International',
    levels: ['PRE_UNIVERSITY', 'UNDERGRADUATE', 'POSTGRADUATE'],
  },

  // South Asia
  {
    slug: 'in-cbse',
    name: 'CBSE (Class 10 and Class 12)',
    shortName: 'CBSE',
    body: 'Central Board of Secondary Education',
    country: 'IN',
    levels: SCHOOL,
  },
  {
    slug: 'in-icse',
    name: 'ICSE (Class 10)',
    shortName: 'ICSE',
    body: 'Council for the Indian School Certificate Examinations',
    country: 'IN',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'in-isc',
    name: 'ISC (Class 12)',
    shortName: 'ISC',
    body: 'Council for the Indian School Certificate Examinations',
    country: 'IN',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'in-jee',
    name: 'JEE Main and JEE Advanced',
    shortName: 'JEE',
    body: 'National Testing Agency; IITs',
    country: 'IN',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'in-neet-ug',
    name: 'NEET-UG',
    shortName: 'NEET',
    body: 'National Testing Agency',
    country: 'IN',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'pk-ssc',
    name: 'SSC / Matriculation (Pakistan)',
    shortName: 'Matric',
    body: 'Boards of Intermediate and Secondary Education',
    country: 'PK',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'pk-hssc',
    name: 'HSSC / Intermediate (Pakistan)',
    shortName: 'Intermediate',
    body: 'Boards of Intermediate and Secondary Education',
    country: 'PK',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'bd-ssc',
    name: 'SSC (Bangladesh)',
    shortName: 'SSC',
    body: 'Education Boards, Bangladesh',
    country: 'BD',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'bd-hsc',
    name: 'HSC (Bangladesh)',
    shortName: 'HSC',
    body: 'Education Boards, Bangladesh',
    country: 'BD',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'np-see',
    name: 'Secondary Education Examination (Nepal)',
    shortName: 'SEE',
    body: 'National Examinations Board, Nepal',
    country: 'NP',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'np-neb-grade-12',
    name: 'NEB Grade 12 (Nepal)',
    shortName: 'NEB +2',
    body: 'National Examinations Board, Nepal',
    country: 'NP',
    levels: ['PRE_UNIVERSITY'],
  },

  // South-East and East Asia
  {
    slug: 'sg-gce-o-level',
    name: 'Singapore-Cambridge GCE O-Level',
    shortName: 'SG O-Level',
    body: 'SEAB and Cambridge',
    country: 'SG',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'sg-gce-a-level',
    name: 'Singapore-Cambridge GCE A-Level',
    shortName: 'SG A-Level',
    body: 'SEAB and Cambridge',
    country: 'SG',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'my-spm',
    name: 'Sijil Pelajaran Malaysia (SPM)',
    shortName: 'SPM',
    body: 'Malaysian Examinations Syndicate',
    country: 'MY',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'my-stpm',
    name: 'Sijil Tinggi Persekolahan Malaysia (STPM)',
    shortName: 'STPM',
    body: 'Malaysian Examinations Council',
    country: 'MY',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'cn-gaokao',
    name: 'Gaokao (National College Entrance Examination)',
    shortName: 'Gaokao',
    body: 'Ministry of Education, China',
    country: 'CN',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'kr-csat',
    name: 'College Scholastic Ability Test (Suneung)',
    shortName: 'CSAT',
    body: 'Korea Institute for Curriculum and Evaluation',
    country: 'KR',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'jp-common-test',
    name: 'Common Test for University Admissions',
    shortName: 'Common Test',
    body: 'National Center for University Entrance Examinations',
    country: 'JP',
    levels: ['PRE_UNIVERSITY'],
  },

  // Africa
  {
    slug: 'waec-wassce',
    name: 'WASSCE',
    shortName: 'WASSCE',
    body: 'West African Examinations Council',
    region: 'West Africa',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'ke-kcse',
    name: 'Kenya Certificate of Secondary Education (KCSE)',
    shortName: 'KCSE',
    body: 'Kenya National Examinations Council',
    country: 'KE',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'za-nsc',
    name: 'National Senior Certificate (Matric)',
    shortName: 'NSC',
    body: 'Department of Basic Education; IEB',
    country: 'ZA',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'tz-csee',
    name: 'Certificate of Secondary Education Examination (CSEE)',
    shortName: 'CSEE',
    body: 'National Examinations Council of Tanzania',
    country: 'TZ',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'tz-acsee',
    name: 'Advanced Certificate of Secondary Education Examination (ACSEE)',
    shortName: 'ACSEE',
    body: 'National Examinations Council of Tanzania',
    country: 'TZ',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'ug-uce',
    name: 'Uganda Certificate of Education (UCE)',
    shortName: 'UCE',
    body: 'Uganda National Examinations Board',
    country: 'UG',
    levels: ['UPPER_SECONDARY'],
  },
  {
    slug: 'ug-uace',
    name: 'Uganda Advanced Certificate of Education (UACE)',
    shortName: 'UACE',
    body: 'Uganda National Examinations Board',
    country: 'UG',
    levels: ['PRE_UNIVERSITY'],
  },

  // Europe and Oceania
  {
    slug: 'fr-baccalaureat',
    name: 'Baccalauréat (France)',
    shortName: 'Bac',
    body: "Ministère de l'Éducation nationale",
    country: 'FR',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'de-abitur',
    name: 'Abitur (Germany)',
    shortName: 'Abitur',
    body: 'State education ministries',
    country: 'DE',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'au-hsc',
    name: 'Higher School Certificate (NSW)',
    shortName: 'HSC',
    body: 'NSW Education Standards Authority',
    country: 'AU',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'au-vce',
    name: 'Victorian Certificate of Education (VCE)',
    shortName: 'VCE',
    body: 'Victorian Curriculum and Assessment Authority',
    country: 'AU',
    levels: ['PRE_UNIVERSITY'],
  },
  {
    slug: 'nz-ncea',
    name: 'NCEA (New Zealand)',
    shortName: 'NCEA',
    body: 'New Zealand Qualifications Authority',
    country: 'NZ',
    levels: SCHOOL,
  },
];

/* ── Subject tree (ISCED-F 2013) ──────────────────────────────────────── */

/** A node: name, optional ISCED code, aliases for search, si/ta names, children. */
const n = (name, opts = {}, children = []) => ({ name, ...opts, children });

export const SUBJECT_TREE = [
  n(
    'General studies and skills',
    {
      slug: 'general-studies',
      isced: '00',
      si: 'සාමාන්‍ය අධ්‍යයන සහ කුසලතා',
      ta: 'பொதுக் கல்வி மற்றும் திறன்கள்',
    },
    [
      n('Literacy and numeracy', { isced: '0021' }, [
        n('Reading and writing', { aliases: ['literacy'] }),
        n('Basic numeracy', { aliases: ['arithmetic'] }),
      ]),
      n('Personal skills and development', { isced: '0031' }, [
        n('Study skills', { aliases: ['exam technique', 'revision'] }),
        n('Life skills'),
        n('Career guidance'),
        n('Common General Test', {
          aliases: ['CGT', 'general knowledge'],
          si: 'පොදු සාමාන්‍ය පරීක්ෂණය',
          ta: 'பொதுச் சாதாரண பரீட்சை',
        }),
      ]),
    ]
  ),

  n('Education', { isced: '01', si: 'අධ්‍යාපනය', ta: 'கல்வியியல்' }, [
    n('Education science', { isced: '0111' }, [
      n('Educational psychology'),
      n('Curriculum and instruction'),
    ]),
    n('Early childhood education', { slug: 'early-childhood-teaching', isced: '0112' }),
    n('Teacher training', { isced: '0113' }),
    n('Subject teacher training', { isced: '0114' }),
  ]),

  n(
    'Arts and humanities',
    { isced: '02', si: 'කලා සහ මානව ශාස්ත්‍ර', ta: 'கலைகள் மற்றும் மானுடவியல்' },
    [
      n('Media production', { slug: 'media-production', isced: '0211' }, [
        n('Film and video production'),
        n('Photography'),
        n('Graphic design'),
      ]),
      n('Design', { slug: 'design-field', isced: '0212' }, [
        n('Design', {
          slug: 'design-ol',
          aliases: ['O/L Design'],
          si: 'නිර්මාණකරණය',
          ta: 'வடிவமைப்பு',
        }),
        n('Fashion design'),
        n('Interior design'),
        n('Industrial and product design'),
      ]),
      n('Fine arts', { isced: '0213' }, [
        n('Art', { aliases: ['drawing', 'painting', 'visual art'], si: 'චිත්‍ර', ta: 'சித்திரம்' }),
        n('Art history'),
      ]),
      n('Handicrafts', { isced: '0214' }, [
        n('Arts and crafts', {
          aliases: ['Art and Crafts'],
          si: 'කලා හා ශිල්ප',
          ta: 'கலையும் கைவினையும்',
        }),
      ]),
      n('Music and performing arts', { isced: '0215' }, [
        n('Oriental music', {
          aliases: ['Eastern music'],
          si: 'පෙරදිග සංගීතය',
          ta: 'கீழைத்தேய சங்கீதம்',
        }),
        n('Western music', { si: 'අපරදිග සංගීතය', ta: 'மேலைத்தேய சங்கீதம்' }),
        n('Carnatic music', { si: 'කර්නාටක සංගීතය', ta: 'கர்நாடக சங்கீதம்' }),
        n('Dancing', {
          slug: 'dancing-indigenous',
          aliases: ['Oriental dancing', 'Indigenous dancing', 'Kandyan dance'],
          si: 'නර්තනය (දේශීය)',
          ta: 'நடனம் (சுதேச)',
        }),
        n('Bharatha Natyam', {
          aliases: ['Bharatha dancing'],
          si: 'භරත නාට්‍යම්',
          ta: 'பரதநாட்டியம்',
        }),
        n('Drama and theatre', { si: 'නාට්‍ය හා රංග කලාව', ta: 'நாடகமும் அரங்கியலும்' }),
        n('Music', { slug: 'music-general' }),
        n('Dance', { slug: 'dance-general' }),
      ]),
      n('Religion and theology', { isced: '0221' }, [
        n('Buddhism', { si: 'බුද්ධ ධර්මය', ta: 'பௌத்தம்' }),
        n('Buddhist civilization', { si: 'බෞද්ධ ශිෂ්ටාචාරය', ta: 'பௌத்த நாகரிகம்' }),
        n('Hinduism', { aliases: ['Saivaneri', 'Saiva Neri'], si: 'හින්දු ධර්මය', ta: 'சைவநெறி' }),
        n('Hindu civilization', { si: 'හින්දු ශිෂ්ටාචාරය', ta: 'இந்து நாகரிகம்' }),
        n('Islam', { si: 'ඉස්ලාම් ධර්මය', ta: 'இஸ்லாம்' }),
        n('Islamic civilization', { si: 'ඉස්ලාම් ශිෂ්ටාචාරය', ta: 'இஸ்லாமிய நாகரிகம்' }),
        n('Christianity', { si: 'ක්‍රිස්තු ධර්මය', ta: 'கிறிஸ்தவம்' }),
        n('Catholicism', { si: 'කතෝලික ධර්මය', ta: 'கத்தோலிக்கம்' }),
        n('Christian civilization', { si: 'ක්‍රිස්තියානි ශිෂ්ටාචාරය', ta: 'கிறிஸ்தவ நாகரிகம்' }),
        n('Theology and comparative religion'),
      ]),
      n('History and archaeology', { isced: '0222' }, [
        n('History', { si: 'ඉතිහාසය', ta: 'வரலாறு' }),
        n('Greek and Roman civilization', {
          si: 'ග්‍රීක හා රෝම ශිෂ්ටාචාරය',
          ta: 'கிரேக்க உரோம நாகரிகம்',
        }),
        n('Archaeology'),
      ]),
      n('Philosophy and ethics', { isced: '0223' }, [
        n('Philosophy'),
        n('Logic and scientific method', {
          aliases: ['Logic'],
          si: 'තර්ක ශාස්ත්‍රය හා විද්‍යාත්මක ක්‍රමය',
          ta: 'அளவையியலும் விஞ்ஞான முறையும்',
        }),
        n('Ethics'),
      ]),
      n('Languages', { slug: 'language-acquisition', isced: '0231' }, [
        n('English', {
          slug: 'english-language',
          aliases: ['General English', 'ESL', 'English language'],
          si: 'ඉංග්‍රීසි',
          ta: 'ஆங்கிலம்',
        }),
        n('Sinhala', {
          slug: 'sinhala-language',
          aliases: ['Sinhala language and literature', 'Sinhala second language'],
          si: 'සිංහල',
          ta: 'சிங்களம்',
        }),
        n('Tamil', {
          slug: 'tamil-language',
          aliases: ['Tamil language and literature', 'Tamil second language'],
          si: 'දෙමළ',
          ta: 'தமிழ்',
        }),
        n('Pali', { si: 'පාලි', ta: 'பாளி' }),
        n('Sanskrit', { si: 'සංස්කෘත', ta: 'சமஸ்கிருதம்' }),
        n('Arabic', { slug: 'arabic-language', si: 'අරාබි', ta: 'அரபு' }),
        n('French', { slug: 'french-language', si: 'ප්‍රංශ', ta: 'பிரெஞ்சு' }),
        n('German', { slug: 'german-language', si: 'ජර්මන්', ta: 'ஜேர்மன்' }),
        n('Hindi', { slug: 'hindi-language', si: 'හින්දි', ta: 'இந்தி' }),
        n('Japanese', { slug: 'japanese-language', si: 'ජපන්', ta: 'ஜப்பானிய மொழி' }),
        n('Chinese', {
          slug: 'chinese-language',
          aliases: ['Mandarin'],
          si: 'චීන',
          ta: 'சீன மொழி',
        }),
        n('Korean', { slug: 'korean-language', si: 'කොරියානු', ta: 'கொரிய மொழி' }),
        n('Russian', { slug: 'russian-language', si: 'රුසියානු', ta: 'ரஷ்ய மொழி' }),
        n('Spanish', { slug: 'spanish-language' }),
        n('Translation and interpreting'),
      ]),
      n('Literature and linguistics', { isced: '0232' }, [
        n('English literature', {
          aliases: ['Appreciation of English literary texts'],
          si: 'ඉංග්‍රීසි සාහිත්‍යය',
          ta: 'ஆங்கில இலக்கியம்',
        }),
        n('Sinhala literature', {
          aliases: ['Appreciation of Sinhala literary texts'],
          si: 'සිංහල සාහිත්‍යය',
          ta: 'சிங்கள இலக்கியம்',
        }),
        n('Tamil literature', {
          aliases: ['Appreciation of Tamil literary texts'],
          si: 'දෙමළ සාහිත්‍යය',
          ta: 'தமிழ் இலக்கியம்',
        }),
        n('Arabic literature', {
          aliases: ['Appreciation of Arabic literary texts'],
          si: 'අරාබි සාහිත්‍යය',
          ta: 'அரபு இலக்கியம்',
        }),
        n('Linguistics'),
        n('Comparative literature'),
      ]),
    ]
  ),

  n(
    'Social sciences, journalism and information',
    {
      slug: 'social-sciences',
      isced: '03',
      si: 'සමාජ විද්‍යා, මාධ්‍ය සහ තොරතුරු',
      ta: 'சமூக விஞ்ஞானங்கள், ஊடகம் மற்றும் தகவல்',
    },
    [
      n('Economics', { slug: 'economics-field', isced: '0311' }, [
        n('Economics', { si: 'ආර්ථික විද්‍යාව', ta: 'பொருளியல்' }),
        n('Econometrics'),
        n('Development studies'),
      ]),
      n('Political science and civics', { isced: '0312' }, [
        n('Political science', { si: 'දේශපාලන විද්‍යාව', ta: 'அரசியல் விஞ்ஞானம்' }),
        n('Civic education', {
          aliases: ['Citizenship education'],
          si: 'පුරවැසි අධ්‍යාපනය',
          ta: 'குடியியற் கல்வி',
        }),
        n('International relations'),
      ]),
      n('Psychology', { slug: 'psychology-field', isced: '0313' }, [n('Psychology')]),
      n('Sociology and cultural studies', { isced: '0314' }, [
        n('Geography', { aliases: ['Human geography'], si: 'භූගෝල විද්‍යාව', ta: 'புவியியல்' }),
        n('Sociology'),
        n('Anthropology'),
        n('Gender studies'),
      ]),
      n('Journalism and media', { isced: '0321' }, [
        n('Communication and media studies', {
          si: 'සන්නිවේදනය හා මාධ්‍ය අධ්‍යයනය',
          ta: 'தொடர்பாடலும் ஊடகக் கற்கையும்',
        }),
        n('Journalism'),
      ]),
      n('Library and information studies', { isced: '0322' }, [
        n('Library and information science'),
      ]),
    ]
  ),

  n(
    'Business, administration and law',
    {
      slug: 'business-and-law',
      isced: '04',
      si: 'ව්‍යාපාර, පරිපාලනය සහ නීතිය',
      ta: 'வணிகம், நிர்வாகம் மற்றும் சட்டம்',
    },
    [
      n('Accounting and taxation', { isced: '0411' }, [
        n('Accounting', { si: 'ගිණුම්කරණය', ta: 'கணக்கீடு' }),
        n('Business and accounting studies', {
          aliases: ['BAS', 'Commerce'],
          si: 'ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය',
          ta: 'வணிகக் கல்வியும் கணக்கீடும்',
        }),
        n('Auditing'),
        n('Taxation'),
      ]),
      n('Finance, banking and insurance', { isced: '0412' }, [
        n('Finance'),
        n('Banking'),
        n('Insurance'),
      ]),
      n('Management and administration', { isced: '0413' }, [
        n('Business studies', { si: 'ව්‍යාපාර අධ්‍යයනය', ta: 'வணிகக் கல்வி' }),
        n('Entrepreneurship studies', {
          aliases: ['Entrepreneurship'],
          si: 'ව්‍යවසායකත්ව අධ්‍යයනය',
          ta: 'தொழில்முனைவுக் கல்வி',
        }),
        n('Management'),
        n('Human resource management'),
        n('Public administration'),
        n('Project management'),
      ]),
      n('Marketing and advertising', { isced: '0414' }, [n('Marketing')]),
      n('Secretarial and office work', { isced: '0415' }, [
        n('Electronic writing and shorthand', {
          aliases: ['Shorthand', 'Typing'],
          si: 'ඉලෙක්ට්‍රොනික ලේඛනය හා කෙටි ලේඛනය',
          ta: 'இலத்திரனியல் எழுத்தும் சுருக்கெழுத்தும்',
        }),
        n('Office administration'),
      ]),
      n('Sales and retail', { isced: '0416' }),
      n('Law', { slug: 'law-field', isced: '0421' }, [
        n('Law'),
        n('Commercial law'),
        n('International law'),
      ]),
    ]
  ),

  n(
    'Natural sciences, mathematics and statistics',
    {
      slug: 'natural-sciences-and-mathematics',
      isced: '05',
      si: 'ස්වභාවික විද්‍යා, ගණිතය සහ සංඛ්‍යානය',
      ta: 'இயற்கை விஞ்ஞானங்கள், கணிதம் மற்றும் புள்ளிவிபரவியல்',
    },
    [
      n('General science', { isced: '0500' }, [
        n('Science', {
          slug: 'science',
          aliases: ['O/L Science', 'Integrated science'],
          si: 'විද්‍යාව',
          ta: 'விஞ்ஞானம்',
        }),
        n('Science for technology', {
          aliases: ['SFT'],
          si: 'තාක්ෂණවේදය සඳහා විද්‍යාව',
          ta: 'தொழினுட்பத்திற்கான விஞ்ஞானம்',
        }),
      ]),
      n('Biology', { slug: 'biology-field', isced: '0511' }, [
        n('Biology', { aliases: ['Botany', 'Zoology'], si: 'ජීව විද්‍යාව', ta: 'உயிரியல்' }),
        n('Microbiology'),
        n('Genetics and molecular biology'),
      ]),
      n('Biochemistry', { slug: 'biochemistry-field', isced: '0512' }, [n('Biochemistry')]),
      n('Environmental sciences', { isced: '0521' }, [n('Environmental science')]),
      n('Natural environments and wildlife', { isced: '0522' }, [n('Ecology and conservation')]),
      n('Chemistry', { slug: 'chemistry-field', isced: '0531' }, [
        n('Chemistry', { si: 'රසායන විද්‍යාව', ta: 'இரசாயனவியல்' }),
      ]),
      n('Earth sciences', { isced: '0532' }, [
        n('Geology'),
        n('Physical geography'),
        n('Meteorology and climate science'),
        n('Oceanography'),
      ]),
      n('Physics', { slug: 'physics-field', isced: '0533' }, [
        n('Physics', { si: 'භෞතික විද්‍යාව', ta: 'பௌதிகவியல்' }),
        n('Astronomy and astrophysics'),
      ]),
      n('Mathematics', { slug: 'mathematics-field', isced: '0541' }, [
        n('Mathematics', {
          slug: 'mathematics',
          aliases: ['Maths', 'Math'],
          si: 'ගණිතය',
          ta: 'கணிதம்',
        }),
        n('Combined mathematics', {
          aliases: ['Combined maths', 'Applied maths', 'Pure maths'],
          si: 'සංයුක්ත ගණිතය',
          ta: 'இணைந்த கணிதம்',
        }),
        n('Higher mathematics', { si: 'උසස් ගණිතය', ta: 'உயர் கணிதம்' }),
        n('Further mathematics'),
      ]),
      n('Statistics', { slug: 'statistics-field', isced: '0542' }, [
        n('Statistics'),
        n('Business statistics', { si: 'ව්‍යාපාර සංඛ්‍යානය', ta: 'வணிகப் புள்ளிவிபரவியல்' }),
      ]),
    ]
  ),

  n(
    'Information and communication technologies',
    {
      slug: 'ict',
      isced: '06',
      si: 'තොරතුරු හා සන්නිවේදන තාක්ෂණය',
      ta: 'தகவல் மற்றும் தொடர்பாடல் தொழினுட்பம்',
    },
    [
      n('Computer use', { isced: '0611' }, [
        n('Information and communication technology', {
          slug: 'information-and-communication-technology',
          aliases: ['ICT', 'IT'],
          si: 'තොරතුරු හා සන්නිවේදන තාක්ෂණය',
          ta: 'தகவல் தொடர்பாடல் தொழினுட்பம்',
        }),
        n('Computer literacy'),
      ]),
      n('Databases and networks', { isced: '0612' }, [
        n('Databases'),
        n('Computer networks'),
        n('Cybersecurity'),
      ]),
      n('Software and applications development', { isced: '0613' }, [
        n('Computer science'),
        n('Software engineering'),
        n('Data science'),
        n('Artificial intelligence and machine learning', { aliases: ['AI', 'ML'] }),
        n('Web development'),
      ]),
    ]
  ),

  n(
    'Engineering, manufacturing and construction',
    {
      slug: 'engineering',
      isced: '07',
      si: 'ඉංජිනේරු, නිෂ්පාදන සහ ඉදිකිරීම්',
      ta: 'பொறியியல், உற்பத்தி மற்றும் கட்டுமானம்',
    },
    [
      n('Engineering (general)', { isced: '0710' }, [
        n('Engineering technology', {
          aliases: ['ET'],
          si: 'ඉංජිනේරු තාක්ෂණවේදය',
          ta: 'பொறியியல் தொழினுட்பவியல்',
        }),
        n('Engineering mathematics'),
      ]),
      n('Chemical engineering', { slug: 'chemical-engineering-field', isced: '0711' }, [
        n('Chemical engineering'),
      ]),
      n('Environmental protection technology', { isced: '0712' }, [n('Environmental engineering')]),
      n('Electricity and energy', { isced: '0713' }, [
        n('Electrical engineering'),
        n('Renewable energy'),
      ]),
      n('Electronics and automation', { isced: '0714' }, [
        n('Electronic engineering'),
        n('Mechatronics and robotics'),
        n('Design, electrical and electronic technology', {
          aliases: ['Electrical and electronic technology'],
          si: 'නිර්මාණකරණය, විද්‍යුත් හා ඉලෙක්ට්‍රොනික තාක්ෂණය',
          ta: 'வடிவமைப்பும் மின், இலத்திரனியல் தொழினுட்பமும்',
        }),
      ]),
      n('Mechanics and metal trades', { isced: '0715' }, [
        n('Mechanical engineering'),
        n('Design and mechanical technology', {
          si: 'නිර්මාණකරණය හා යාන්ත්‍රික තාක්ෂණය',
          ta: 'வடிவமைப்பும் இயந்திரத் தொழினுட்பமும்',
        }),
      ]),
      n('Motor vehicles, ships and aircraft', { isced: '0716' }, [
        n('Automotive engineering'),
        n('Aeronautical engineering'),
        n('Marine engineering'),
      ]),
      n('Food processing', { isced: '0721' }, [n('Food science and technology')]),
      n('Materials', { isced: '0722' }, [n('Materials science')]),
      n('Textiles, clothes and footwear', { isced: '0723' }, [n('Textile and apparel technology')]),
      n('Mining and extraction', { isced: '0724' }, [n('Mining and mineral engineering')]),
      n('Architecture and town planning', { isced: '0731' }, [
        n('Architecture'),
        n('Town and country planning'),
      ]),
      n('Building and civil engineering', { isced: '0732' }, [
        n('Civil engineering'),
        n('Quantity surveying'),
        n('Design and construction technology', {
          si: 'නිර්මාණකරණය හා ඉදිකිරීම් තාක්ෂණය',
          ta: 'வடிவமைப்பும் நிர்மாணத் தொழினுட்பமும்',
        }),
      ]),
    ]
  ),

  n(
    'Agriculture, forestry, fisheries and veterinary',
    {
      slug: 'agriculture',
      isced: '08',
      si: 'කෘෂිකර්මය, වන වගාව, ධීවර සහ පශු වෛද්‍ය',
      ta: 'விவசாயம், வனவியல், மீன்பிடி மற்றும் கால்நடை மருத்துவம்',
    },
    [
      n('Crop and livestock production', { isced: '0811' }, [
        n('Agricultural science', {
          aliases: ['Agriculture'],
          si: 'කෘෂි විද්‍යාව',
          ta: 'விவசாய விஞ்ஞானம்',
        }),
        n('Agriculture and food technology', {
          si: 'කෘෂිකර්මය හා ආහාර තාක්ෂණය',
          ta: 'விவசாயமும் உணவுத் தொழினுட்பமும்',
        }),
        n('Bio-systems technology', {
          aliases: ['BST', 'Biosystems technology'],
          si: 'ජෛව පද්ධති තාක්ෂණවේදය',
          ta: 'உயிர் முறைமைகள் தொழினுட்பவியல்',
        }),
        n('Animal science'),
      ]),
      n('Horticulture', { slug: 'horticulture-field', isced: '0812' }, [n('Horticulture')]),
      n('Forestry', { slug: 'forestry-field', isced: '0821' }, [n('Forestry')]),
      n('Fisheries', { isced: '0831' }, [
        n('Aquatic bioresources technology', {
          si: 'ජලජ ජෛව සම්පත් තාක්ෂණය',
          ta: 'நீர்வாழ் உயிரியல் வளத் தொழினுட்பம்',
        }),
        n('Aquaculture and fisheries'),
      ]),
      n('Veterinary', { isced: '0841' }, [n('Veterinary science')]),
    ]
  ),

  n(
    'Health and welfare',
    { slug: 'health', isced: '09', si: 'සෞඛ්‍යය සහ සුබසාධනය', ta: 'சுகாதாரம் மற்றும் நலன்புரி' },
    [
      n('Dental studies', { isced: '0911' }, [n('Dentistry')]),
      n('Medicine', { slug: 'medicine-field', isced: '0912' }, [
        n('Medicine', { aliases: ['MBBS'] }),
        n('Anatomy'),
        n('Physiology'),
        n('Pathology'),
        n('Public health'),
      ]),
      n('Nursing and midwifery', { isced: '0913' }, [n('Nursing'), n('Midwifery')]),
      n('Medical diagnostic and treatment technology', { isced: '0914' }, [
        n('Medical laboratory science'),
        n('Radiography'),
      ]),
      n('Therapy and rehabilitation', { isced: '0915' }, [
        n('Physiotherapy'),
        n('Nutrition and dietetics'),
        n('Speech and language therapy'),
      ]),
      n('Pharmacy', { slug: 'pharmacy-field', isced: '0916' }, [n('Pharmacy')]),
      n('Traditional and complementary medicine', { isced: '0917' }, [
        n('Ayurveda', { si: 'ආයුර්වේදය', ta: 'ஆயுர்வேதம்' }),
        n('Siddha medicine', { ta: 'சித்த மருத்துவம்' }),
        n('Unani medicine'),
      ]),
      n('Care of the elderly and disabled adults', { isced: '0921' }),
      n('Child care and youth services', { isced: '0922' }),
      n('Social work and counselling', { isced: '0923' }, [n('Social work'), n('Counselling')]),
    ]
  ),

  n('Services', { isced: '10', si: 'සේවා', ta: 'சேவைகள்' }, [
    n('Domestic services', { isced: '1011' }, [
      n('Home economics', {
        aliases: ['Home science'],
        si: 'ගෘහ ආර්ථික විද්‍යාව',
        ta: 'மனைப் பொருளியல்',
      }),
    ]),
    n('Hair and beauty services', { isced: '1012' }),
    n('Hotel, restaurants and catering', { isced: '1013' }, [n('Hospitality management')]),
    n('Sports', { slug: 'sports-field', isced: '1014' }, [
      n('Health and physical education', {
        aliases: ['PE', 'HPE'],
        si: 'සෞඛ්‍යය හා ශාරීරික අධ්‍යාපනය',
        ta: 'சுகாதாரமும் உடற்கல்வியும்',
      }),
      n('Sports science'),
    ]),
    n('Travel, tourism and leisure', { isced: '1015' }, [n('Tourism management')]),
    n('Occupational health and safety', { isced: '1022' }),
    n('Security services', { isced: '1032' }),
    n('Transport services', { isced: '1041' }, [n('Logistics and supply chain')]),
  ]),

  // Not a field of study: books people read for their own sake. Keeps the
  // existing "fiction" category.
  n(
    'Leisure reading',
    { slug: 'leisure-reading', si: 'විනෝදාත්මක කියවීම', ta: 'பொழுதுபோக்கு வாசிப்பு' },
    [
      n('Fiction', { slug: 'fiction', si: 'ප්‍රබන්ධ', ta: 'புனைகதை' }),
      n('Poetry', { si: 'කාව්‍ය', ta: 'கவிதை' }),
      n("Children's books", { slug: 'childrens-books', si: 'ළමා පොත්', ta: 'சிறுவர் நூல்கள்' }),
      n('Biography and memoir'),
      n('General knowledge'),
    ]
  ),
];

/* ── Sri Lankan exam subjects ─────────────────────────────────────────── */
// Subject slugs from SUBJECT_TREE that each exam offers, so the upload form
// and filters can show these first when the exam is chosen.

export const CURRICULUM_SUBJECTS = {
  'lk-gce-ol': [
    // Compulsory
    'buddhism',
    'hinduism',
    'islam',
    'christianity',
    'catholicism',
    'sinhala-language',
    'tamil-language',
    'english-language',
    'mathematics',
    'science',
    'history',
    // Group I
    'business-and-accounting-studies',
    'geography',
    'civic-education',
    'entrepreneurship-studies',
    'pali',
    'sanskrit',
    'arabic-language',
    'french-language',
    'german-language',
    'hindi-language',
    'japanese-language',
    'chinese-language',
    'korean-language',
    'russian-language',
    // Group II
    'oriental-music',
    'western-music',
    'carnatic-music',
    'dancing-indigenous',
    'bharatha-natyam',
    'art',
    'drama-and-theatre',
    'english-literature',
    'sinhala-literature',
    'tamil-literature',
    'arabic-literature',
    // Group III
    'information-and-communication-technology',
    'agriculture-and-food-technology',
    'aquatic-bioresources-technology',
    'arts-and-crafts',
    'home-economics',
    'health-and-physical-education',
    'communication-and-media-studies',
    'design-and-construction-technology',
    'design-and-mechanical-technology',
    'design-electrical-and-electronic-technology',
    'design-ol',
    'electronic-writing-and-shorthand',
  ],
  'lk-gce-al': [
    // Physical and biological science
    'combined-mathematics',
    'higher-mathematics',
    'physics',
    'chemistry',
    'biology',
    'agricultural-science',
    'information-and-communication-technology',
    // Commerce
    'accounting',
    'business-studies',
    'economics',
    'business-statistics',
    // Technology
    'engineering-technology',
    'bio-systems-technology',
    'science-for-technology',
    // Arts: social sciences, religions and civilisations, aesthetics, languages
    'political-science',
    'history',
    'geography',
    'logic-and-scientific-method',
    'home-economics',
    'communication-and-media-studies',
    'buddhism',
    'buddhist-civilization',
    'hinduism',
    'hindu-civilization',
    'islam',
    'islamic-civilization',
    'christianity',
    'christian-civilization',
    'greek-and-roman-civilization',
    'art',
    'dancing-indigenous',
    'bharatha-natyam',
    'oriental-music',
    'carnatic-music',
    'western-music',
    'drama-and-theatre',
    'sinhala-language',
    'tamil-language',
    'english-language',
    'pali',
    'sanskrit',
    'arabic-language',
    'french-language',
    'german-language',
    'japanese-language',
    'chinese-language',
    'hindi-language',
    'russian-language',
    'korean-language',
    // Compulsory papers
    'common-general-test',
  ],
  'lk-grade-5-scholarship': [
    'sinhala-language',
    'tamil-language',
    'mathematics',
    'general-knowledge',
  ],
};

/* ── Helpers ──────────────────────────────────────────────────────────── */

export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Every node with its slug resolved and its parent's slug, depth first. */
export function flattenTree(tree = SUBJECT_TREE, parentSlug = null, depth = 0, out = []) {
  tree.forEach((node, i) => {
    const slug = node.slug ?? slugify(node.name);
    out.push({
      slug,
      name: node.name,
      isced: node.isced ?? null,
      aliases: node.aliases ?? [],
      translations: {
        ...(NAME_TRANSLATIONS[node.name]?.si && { si: NAME_TRANSLATIONS[node.name].si }),
        ...(NAME_TRANSLATIONS[node.name]?.ta && { ta: NAME_TRANSLATIONS[node.name].ta }),
        ...(node.si && { si: node.si }),
        ...(node.ta && { ta: node.ta }),
      },
      parentSlug,
      depth,
      sortOrder: i,
    });
    flattenTree(node.children ?? [], slug, depth + 1, out);
  });
  if (depth === 0) {
    // A field named like one of its subjects ("Physics" > "Physics") borrows
    // that subject's names.
    for (const item of out) {
      if (item.translations.si && item.translations.ta) continue;
      const twin = out.find(
        (c) => c.parentSlug === item.slug && c.name === item.name && c.translations.si
      );
      if (twin) item.translations = { ...twin.translations, ...item.translations };
    }
  }
  return out;
}
