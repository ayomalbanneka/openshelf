/**
 * Sinhala and Tamil names for subject-tree nodes that do not carry inline
 * `si`/`ta` in taxonomy.js: mostly ISCED detailed fields and university
 * subjects. Keyed by the English name. An inline translation on the node
 * always wins over this table.
 *
 * Terms follow the usage of Sri Lankan university faculties and the
 * Department of Official Languages glossaries where one exists. They have
 * not had a native-speaker review yet; corrections are welcome.
 */
export const NAME_TRANSLATIONS = {
  // Education
  'Literacy and numeracy': {
    si: 'සාක්ෂරතාව සහ සංඛ්‍යාත්මක හැකියාව',
    ta: 'எழுத்தறிவும் எண்ணறிவும்',
  },
  'Reading and writing': { si: 'කියවීම සහ ලිවීම', ta: 'வாசிப்பும் எழுத்தும்' },
  'Basic numeracy': { si: 'මූලික සංඛ්‍යා හැකියාව', ta: 'அடிப்படை எண்ணறிவு' },
  'Personal skills and development': {
    si: 'පෞද්ගලික කුසලතා සහ සංවර්ධනය',
    ta: 'தனிப்பட்ட திறன்களும் மேம்பாடும்',
  },
  'Study skills': { si: 'අධ්‍යයන කුසලතා', ta: 'கற்றல் திறன்கள்' },
  'Life skills': { si: 'ජීවන කුසලතා', ta: 'வாழ்க்கைத் திறன்கள்' },
  'Career guidance': { si: 'වෘත්තීය මාර්ගෝපදේශනය', ta: 'தொழில் வழிகாட்டல்' },
  'Education science': { si: 'අධ්‍යාපන විද්‍යාව', ta: 'கல்வியியல்' },
  'Educational psychology': { si: 'අධ්‍යාපන මනෝවිද්‍යාව', ta: 'கல்வி உளவியல்' },
  'Curriculum and instruction': { si: 'විෂයමාලාව සහ ඉගැන්වීම', ta: 'பாடத்திட்டமும் கற்பித்தலும்' },
  'Early childhood education': { si: 'ළමා වියේ අධ්‍යාපනය', ta: 'முன்பிள்ளைப் பருவக் கல்வி' },
  'Teacher training': { si: 'ගුරු පුහුණුව', ta: 'ஆசிரியர் பயிற்சி' },
  'Subject teacher training': { si: 'විෂය ගුරු පුහුණුව', ta: 'பாட ஆசிரியர் பயிற்சி' },

  // Arts and humanities
  'Media production': { si: 'මාධ්‍ය නිෂ්පාදනය', ta: 'ஊடகத் தயாரிப்பு' },
  'Film and video production': {
    si: 'චිත්‍රපට සහ වීඩියෝ නිෂ්පාදනය',
    ta: 'திரைப்பட, காணொளித் தயாரிப்பு',
  },
  Photography: { si: 'ඡායාරූපකරණය', ta: 'புகைப்படக்கலை' },
  'Graphic design': { si: 'ග්‍රැෆික් නිර්මාණය', ta: 'வரைகலை வடிவமைப்பு' },
  'Fashion design': { si: 'විලාසිතා නිර්මාණය', ta: 'ஆடை வடிவமைப்பு' },
  'Interior design': { si: 'අභ්‍යන්තර නිර්මාණය', ta: 'உள்ளக வடிவமைப்பு' },
  'Industrial and product design': {
    si: 'කාර්මික සහ නිෂ්පාදන නිර්මාණය',
    ta: 'தொழில்துறை, உற்பத்திப் பொருள் வடிவமைப்பு',
  },
  'Fine arts': { si: 'ලලිත කලා', ta: 'நுண்கலைகள்' },
  'Art history': { si: 'කලා ඉතිහාසය', ta: 'கலை வரலாறு' },
  Handicrafts: { si: 'අත්කම්', ta: 'கைவினைகள்' },
  'Music and performing arts': { si: 'සංගීතය සහ රංග කලා', ta: 'இசையும் அரங்கக் கலைகளும்' },
  Music: { si: 'සංගීතය', ta: 'இசை' },
  Dance: { si: 'නර්තනය', ta: 'நடனம்' },
  'Religion and theology': { si: 'ආගම සහ දේවධර්මය', ta: 'சமயமும் இறையியலும்' },
  'Theology and comparative religion': {
    si: 'දේවධර්මය සහ සංසන්දනාත්මක ආගම්',
    ta: 'இறையியலும் ஒப்பீட்டுச் சமயமும்',
  },
  'History and archaeology': { si: 'ඉතිහාසය සහ පුරාවිද්‍යාව', ta: 'வரலாறும் தொல்லியலும்' },
  Archaeology: { si: 'පුරාවිද්‍යාව', ta: 'தொல்லியல்' },
  'Philosophy and ethics': { si: 'දර්ශනය සහ ආචාර විද්‍යාව', ta: 'மெய்யியலும் அறவியலும்' },
  Philosophy: { si: 'දර්ශනය', ta: 'மெய்யியல்' },
  Ethics: { si: 'ආචාර විද්‍යාව', ta: 'அறவியல்' },
  Languages: { si: 'භාෂා', ta: 'மொழிகள்' },
  Spanish: { si: 'ස්පාඤ්ඤ', ta: 'ஸ்பானிஷ்' },
  'Translation and interpreting': {
    si: 'පරිවර්තනය සහ භාෂණ පරිවර්තනය',
    ta: 'மொழிபெயர்ப்பும் உரைபெயர்ப்பும்',
  },
  'Literature and linguistics': { si: 'සාහිත්‍යය සහ වාග් විද්‍යාව', ta: 'இலக்கியமும் மொழியியலும்' },
  Linguistics: { si: 'වාග් විද්‍යාව', ta: 'மொழியியல்' },
  'Comparative literature': { si: 'සංසන්දනාත්මක සාහිත්‍යය', ta: 'ஒப்பிலக்கியம்' },

  // Social sciences, journalism and information
  Econometrics: { si: 'ආර්ථිකමිතිය', ta: 'பொருளியல் அளவையியல்' },
  'Development studies': { si: 'සංවර්ධන අධ්‍යයනය', ta: 'அபிவிருத்திக் கற்கைகள்' },
  'Political science and civics': {
    si: 'දේශපාලන විද්‍යාව සහ පුරවැසි අධ්‍යාපනය',
    ta: 'அரசியல் அறிவியலும் குடியியலும்',
  },
  'International relations': { si: 'ජාත්‍යන්තර සබඳතා', ta: 'சர்வதேச உறவுகள்' },
  Psychology: { si: 'මනෝවිද්‍යාව', ta: 'உளவியல்' },
  'Sociology and cultural studies': {
    si: 'සමාජ විද්‍යාව සහ සංස්කෘතික අධ්‍යයනය',
    ta: 'சமூகவியலும் பண்பாட்டுக் கற்கைகளும்',
  },
  Sociology: { si: 'සමාජ විද්‍යාව', ta: 'சமூகவியல்' },
  Anthropology: { si: 'මානව විද්‍යාව', ta: 'மானிடவியல்' },
  'Gender studies': { si: 'ස්ත්‍රී පුරුෂ සමාජභාව අධ්‍යයනය', ta: 'பால்நிலைக் கற்கைகள்' },
  'Journalism and media': { si: 'ජනමාධ්‍යවේදය සහ මාධ්‍ය', ta: 'இதழியலும் ஊடகமும்' },
  Journalism: { si: 'ජනමාධ්‍යවේදය', ta: 'இதழியல்' },
  'Library and information studies': {
    si: 'පුස්තකාල සහ තොරතුරු අධ්‍යයනය',
    ta: 'நூலக, தகவல் கற்கைகள்',
  },
  'Library and information science': {
    si: 'පුස්තකාල සහ තොරතුරු විද්‍යාව',
    ta: 'நூலக, தகவல் அறிவியல்',
  },

  // Business, administration and law
  'Accounting and taxation': { si: 'ගිණුම්කරණය සහ බදුකරණය', ta: 'கணக்கியலும் வரிவிதிப்பும்' },
  Auditing: { si: 'විගණනය', ta: 'கணக்காய்வு' },
  Taxation: { si: 'බදුකරණය', ta: 'வரிவிதிப்பு' },
  'Finance, banking and insurance': {
    si: 'මූල්‍ය, බැංකුකරණය සහ රක්ෂණය',
    ta: 'நிதி, வங்கியியல், காப்புறுதி',
  },
  Finance: { si: 'මූල්‍ය', ta: 'நிதி' },
  Banking: { si: 'බැංකුකරණය', ta: 'வங்கியியல்' },
  Insurance: { si: 'රක්ෂණය', ta: 'காப்புறுதி' },
  'Management and administration': {
    si: 'කළමනාකරණය සහ පරිපාලනය',
    ta: 'முகாமைத்துவமும் நிர்வாகமும்',
  },
  Management: { si: 'කළමනාකරණය', ta: 'முகாமைத்துவம்' },
  'Human resource management': { si: 'මානව සම්පත් කළමනාකරණය', ta: 'மனிதவள முகாமைத்துவம்' },
  'Public administration': { si: 'රාජ්‍ය පරිපාලනය', ta: 'பொது நிர்வாகம்' },
  'Project management': { si: 'ව්‍යාපෘති කළමනාකරණය', ta: 'கருத்திட்ட முகாமைத்துவம்' },
  'Marketing and advertising': {
    si: 'අලෙවිකරණය සහ වෙළඳ ප්‍රචාරණය',
    ta: 'சந்தைப்படுத்தலும் விளம்பரமும்',
  },
  Marketing: { si: 'අලෙවිකරණය', ta: 'சந்தைப்படுத்தல்' },
  'Secretarial and office work': { si: 'ලේකම් සහ කාර්යාල කටයුතු', ta: 'செயலக, அலுவலகப் பணிகள்' },
  'Office administration': { si: 'කාර්යාල පරිපාලනය', ta: 'அலுவலக நிர்வாகம்' },
  'Sales and retail': { si: 'විකුණුම් සහ සිල්ලර වෙළඳාම', ta: 'விற்பனையும் சில்லறை வணிகமும்' },
  Law: { si: 'නීතිය', ta: 'சட்டம்' },
  'Commercial law': { si: 'වාණිජ නීතිය', ta: 'வணிகச் சட்டம்' },
  'International law': { si: 'ජාත්‍යන්තර නීතිය', ta: 'சர்வதேசச் சட்டம்' },

  // Natural sciences, mathematics and statistics
  'General science': { si: 'සාමාන්‍ය විද්‍යාව', ta: 'பொது அறிவியல்' },
  Microbiology: { si: 'ක්ෂුද්‍රජීව විද්‍යාව', ta: 'நுண்ணுயிரியல்' },
  'Genetics and molecular biology': {
    si: 'ප්‍රවේණි විද්‍යාව සහ අණුක ජීව විද්‍යාව',
    ta: 'மரபியலும் மூலக்கூற்று உயிரியலும்',
  },
  Biochemistry: { si: 'ජෛව රසායනය', ta: 'உயிர்வேதியியல்' },
  'Environmental sciences': { si: 'පාරිසරික විද්‍යා', ta: 'சுற்றாடல் அறிவியல்கள்' },
  'Environmental science': { si: 'පාරිසරික විද්‍යාව', ta: 'சுற்றாடல் அறிவியல்' },
  'Natural environments and wildlife': {
    si: 'ස්වාභාවික පරිසරය සහ වනජීවී',
    ta: 'இயற்கைச் சூழலும் வனவிலங்குகளும்',
  },
  'Ecology and conservation': { si: 'පරිසර විද්‍යාව සහ සංරක්ෂණය', ta: 'சூழலியலும் பாதுகாப்பும்' },
  'Earth sciences': { si: 'භූ විද්‍යා', ta: 'புவி அறிவியல்கள்' },
  Geology: { si: 'භූ විද්‍යාව', ta: 'புவிச்சரிதவியல்' },
  'Physical geography': { si: 'භෞතික භූගෝල විද්‍යාව', ta: 'பௌதிகப் புவியியல்' },
  'Meteorology and climate science': {
    si: 'කාලගුණ විද්‍යාව සහ දේශගුණ විද්‍යාව',
    ta: 'வானிலையியலும் காலநிலை அறிவியலும்',
  },
  Oceanography: { si: 'සාගර විද්‍යාව', ta: 'சமுத்திரவியல்' },
  'Astronomy and astrophysics': {
    si: 'තාරකා විද්‍යාව සහ තාරකා භෞතික විද්‍යාව',
    ta: 'வானியலும் வானியற்பியலும்',
  },
  'Further mathematics': { si: 'උසස් ගණිතය', ta: 'மேலதிகக் கணிதம்' },
  Statistics: { si: 'සංඛ්‍යානය', ta: 'புள்ளிவிபரவியல்' },

  // Information and communication technologies
  'Computer use': { si: 'පරිගණක භාවිතය', ta: 'கணினிப் பயன்பாடு' },
  'Computer literacy': { si: 'පරිගණක සාක්ෂරතාව', ta: 'கணினி அறிவு' },
  'Databases and networks': { si: 'දත්ත සමුදාය සහ ජාල', ta: 'தரவுத்தளங்களும் வலையமைப்புகளும்' },
  Databases: { si: 'දත්ත සමුදාය', ta: 'தரவுத்தளங்கள்' },
  'Computer networks': { si: 'පරිගණක ජාල', ta: 'கணினி வலையமைப்புகள்' },
  Cybersecurity: { si: 'සයිබර් ආරක්ෂාව', ta: 'இணையப் பாதுகாப்பு' },
  'Software and applications development': {
    si: 'මෘදුකාංග සහ යෙදුම් සංවර්ධනය',
    ta: 'மென்பொருள், பயன்பாட்டு உருவாக்கம்',
  },
  'Computer science': { si: 'පරිගණක විද්‍යාව', ta: 'கணினி அறிவியல்' },
  'Software engineering': { si: 'මෘදුකාංග ඉංජිනේරු විද්‍යාව', ta: 'மென்பொருள் பொறியியல்' },
  'Data science': { si: 'දත්ත විද්‍යාව', ta: 'தரவு அறிவியல்' },
  'Artificial intelligence and machine learning': {
    si: 'කෘත්‍රිම බුද්ධිය සහ යන්ත්‍ර ඉගෙනුම',
    ta: 'செயற்கை நுண்ணறிவும் இயந்திரக் கற்றலும்',
  },
  'Web development': { si: 'වෙබ් සංවර්ධනය', ta: 'இணைய உருவாக்கம்' },

  // Engineering, manufacturing and construction
  'Engineering (general)': { si: 'ඉංජිනේරු විද්‍යාව (සාමාන්‍ය)', ta: 'பொறியியல் (பொது)' },
  'Engineering mathematics': { si: 'ඉංජිනේරු ගණිතය', ta: 'பொறியியல் கணிதம்' },
  'Chemical engineering': { si: 'රසායන ඉංජිනේරු විද්‍යාව', ta: 'இரசாயனப் பொறியியல்' },
  'Environmental protection technology': {
    si: 'පරිසර ආරක්ෂණ තාක්ෂණය',
    ta: 'சுற்றாடல் பாதுகாப்புத் தொழில்நுட்பம்',
  },
  'Environmental engineering': { si: 'පාරිසරික ඉංජිනේරු විද්‍යාව', ta: 'சுற்றாடல் பொறியியல்' },
  'Electricity and energy': { si: 'විදුලිය සහ බලශක්තිය', ta: 'மின்சாரமும் சக்தியும்' },
  'Electrical engineering': { si: 'විදුලි ඉංජිනේරු විද්‍යාව', ta: 'மின் பொறியியல்' },
  'Renewable energy': { si: 'පුනර්ජනනීය බලශක්තිය', ta: 'புதுப்பிக்கத்தக்க சக்தி' },
  'Electronics and automation': {
    si: 'ඉලෙක්ට්‍රොනික සහ ස්වයංක්‍රීයකරණය',
    ta: 'இலத்திரனியலும் தன்னியக்கமும்',
  },
  'Electronic engineering': { si: 'ඉලෙක්ට්‍රොනික ඉංජිනේරු විද්‍යාව', ta: 'இலத்திரனியல் பொறியியல்' },
  'Mechatronics and robotics': {
    si: 'යාන්ත්‍රික ඉලෙක්ට්‍රොනික සහ රොබෝ තාක්ෂණය',
    ta: 'மெக்கட்ரோனிக்ஸும் இயந்திரனியலும்',
  },
  'Mechanics and metal trades': {
    si: 'යාන්ත්‍රික සහ ලෝහ කර්මාන්ත',
    ta: 'இயந்திரவியலும் உலோகத் தொழில்களும்',
  },
  'Mechanical engineering': { si: 'යාන්ත්‍රික ඉංජිනේරු විද්‍යාව', ta: 'இயந்திரப் பொறியியல்' },
  'Motor vehicles, ships and aircraft': {
    si: 'මෝටර් වාහන, නැව් සහ ගුවන් යානා',
    ta: 'மோட்டார் வாகனங்கள், கப்பல்கள், விமானங்கள்',
  },
  'Automotive engineering': { si: 'මෝටර් රථ ඉංජිනේරු විද්‍යාව', ta: 'தானுந்துப் பொறியியல்' },
  'Aeronautical engineering': { si: 'ගුවන් ඉංජිනේරු විද්‍යාව', ta: 'வானூர்திப் பொறியியல்' },
  'Marine engineering': { si: 'සමුද්‍ර ඉංජිනේරු විද්‍යාව', ta: 'கடல்சார் பொறியியல்' },
  'Food processing': { si: 'ආහාර සැකසීම', ta: 'உணவுப் பதப்படுத்தல்' },
  'Food science and technology': {
    si: 'ආහාර විද්‍යාව සහ තාක්ෂණය',
    ta: 'உணவு அறிவியலும் தொழில்நுட்பமும்',
  },
  Materials: { si: 'ද්‍රව්‍ය', ta: 'பொருட்கள்' },
  'Materials science': { si: 'ද්‍රව්‍ය විද්‍යාව', ta: 'பொருளறிவியல்' },
  'Textiles, clothes and footwear': { si: 'රෙදිපිළි, ඇඟලුම් සහ පාවහන්', ta: 'புடவை, ஆடை, காலணி' },
  'Textile and apparel technology': {
    si: 'රෙදිපිළි සහ ඇඟලුම් තාක්ෂණය',
    ta: 'புடவை, ஆடைத் தொழில்நுட்பம்',
  },
  'Mining and extraction': { si: 'පතල් කැණීම සහ නිස්සාරණය', ta: 'சுரங்கமும் பிரித்தெடுத்தலும்' },
  'Mining and mineral engineering': {
    si: 'පතල් සහ ඛනිජ ඉංජිනේරු විද්‍යාව',
    ta: 'சுரங்க, கனிமப் பொறியியல்',
  },
  'Architecture and town planning': {
    si: 'ගෘහ නිර්මාණ ශිල්පය සහ නගර සැලසුම්කරණය',
    ta: 'கட்டடக்கலையும் நகரத் திட்டமிடலும்',
  },
  Architecture: { si: 'ගෘහ නිර්මාණ ශිල්පය', ta: 'கட்டடக்கலை' },
  'Town and country planning': { si: 'නගර සහ ග්‍රාම සැලසුම්කරණය', ta: 'நகர, நாட்டுத் திட்டமிடல்' },
  'Building and civil engineering': {
    si: 'ගොඩනැගිලි සහ සිවිල් ඉංජිනේරු විද්‍යාව',
    ta: 'கட்டடப் பொறியியலும் குடிசார் பொறியியலும்',
  },
  'Civil engineering': { si: 'සිවිල් ඉංජිනේරු විද්‍යාව', ta: 'குடிசார் பொறியியல்' },
  'Quantity surveying': { si: 'ප්‍රමාණ සමීක්ෂණය', ta: 'கணிய அளவையியல்' },

  // Agriculture, forestry, fisheries and veterinary
  'Crop and livestock production': { si: 'බෝග සහ සත්ව නිෂ්පාදනය', ta: 'பயிர், கால்நடை உற்பத்தி' },
  'Animal science': { si: 'සත්ව විද්‍යාව', ta: 'விலங்கு அறிவியல்' },
  Horticulture: { si: 'උද්‍යාන විද්‍යාව', ta: 'தோட்டக்கலை' },
  Forestry: { si: 'වන විද්‍යාව', ta: 'வனவியல்' },
  Fisheries: { si: 'ධීවර', ta: 'மீன்பிடி' },
  'Aquaculture and fisheries': {
    si: 'ජලජ වගාව සහ ධීවර',
    ta: 'நீர்வாழ் உயிரின வளர்ப்பும் மீன்பிடியும்',
  },
  Veterinary: { si: 'පශු වෛද්‍ය', ta: 'கால்நடை மருத்துவம்' },
  'Veterinary science': { si: 'පශු වෛද්‍ය විද්‍යාව', ta: 'கால்நடை மருத்துவ அறிவியல்' },

  // Health and welfare
  'Dental studies': { si: 'දන්ත අධ්‍යයනය', ta: 'பல் மருத்துவக் கற்கைகள்' },
  Dentistry: { si: 'දන්ත වෛද්‍ය විද්‍යාව', ta: 'பல் மருத்துவம்' },
  Medicine: { si: 'වෛද්‍ය විද්‍යාව', ta: 'மருத்துவம்' },
  Anatomy: { si: 'ව්‍යුහ විද්‍යාව', ta: 'உடற்கூற்றியல்' },
  Physiology: { si: 'කායික විද්‍යාව', ta: 'உடற்றொழிலியல்' },
  Pathology: { si: 'රෝග විද්‍යාව', ta: 'நோயியல்' },
  'Public health': { si: 'මහජන සෞඛ්‍යය', ta: 'பொதுச் சுகாதாரம்' },
  'Nursing and midwifery': { si: 'හෙද සහ වින්නඹු සේවය', ta: 'தாதியியலும் மருத்துவமாதுப் பணியும்' },
  Nursing: { si: 'හෙද සේවය', ta: 'தாதியியல்' },
  Midwifery: { si: 'වින්නඹු සේවය', ta: 'மருத்துவமாதுப் பணி' },
  'Medical diagnostic and treatment technology': {
    si: 'වෛද්‍ය රෝග විනිශ්චය සහ ප්‍රතිකාර තාක්ෂණය',
    ta: 'மருத்துவ நோயறிதல், சிகிச்சைத் தொழில்நுட்பம்',
  },
  'Medical laboratory science': {
    si: 'වෛද්‍ය රසායනාගාර විද්‍යාව',
    ta: 'மருத்துவ ஆய்வுகூட அறிவியல்',
  },
  Radiography: { si: 'විකිරණ ශිල්පය', ta: 'கதிர்ப்படவியல்' },
  'Therapy and rehabilitation': {
    si: 'චිකිත්සාව සහ පුනරුත්ථාපනය',
    ta: 'சிகிச்சையும் புனர்வாழ்வும்',
  },
  Physiotherapy: { si: 'භෞත චිකිත්සාව', ta: 'உடலியக்க மருத்துவம்' },
  'Nutrition and dietetics': { si: 'පෝෂණය සහ ආහාරවේදය', ta: 'போசணையும் உணவியலும்' },
  'Speech and language therapy': { si: 'කථන සහ භාෂා චිකිත්සාව', ta: 'பேச்சு, மொழிச் சிகிச்சை' },
  Pharmacy: { si: 'ඖෂධවේදය', ta: 'மருந்தகவியல்' },
  'Traditional and complementary medicine': {
    si: 'සාම්ප්‍රදායික සහ අනුපූරක වෛද්‍ය ක්‍රම',
    ta: 'பாரம்பரிய, நிரப்பு மருத்துவம்',
  },
  'Siddha medicine': { si: 'සිද්ධ වෛද්‍ය ක්‍රමය', ta: 'சித்த மருத்துவம்' },
  'Unani medicine': { si: 'යුනානි වෛද්‍ය ක්‍රමය', ta: 'யூனானி மருத்துவம்' },
  'Care of the elderly and disabled adults': {
    si: 'වැඩිහිටි සහ ආබාධිත සත්කාරය',
    ta: 'முதியோர், மாற்றுத்திறனாளர் பராமரிப்பு',
  },
  'Child care and youth services': {
    si: 'ළමා රැකවරණය සහ තරුණ සේවා',
    ta: 'சிறுவர் பராமரிப்பும் இளைஞர் சேவைகளும்',
  },
  'Social work and counselling': { si: 'සමාජ වැඩ සහ උපදේශනය', ta: 'சமூகப் பணியும் உளவளத்துணையும்' },
  'Social work': { si: 'සමාජ වැඩ', ta: 'சமூகப் பணி' },
  Counselling: { si: 'උපදේශනය', ta: 'உளவளத்துணை' },

  // Services
  'Domestic services': { si: 'ගෘහ සේවා', ta: 'வீட்டுச் சேவைகள்' },
  'Hair and beauty services': { si: 'කොණ්ඩ සහ රූපලාවණ්‍ය සේවා', ta: 'சிகை, அழகுக்கலைச் சேவைகள்' },
  'Hotel, restaurants and catering': {
    si: 'හෝටල්, අවන්හල් සහ ආහාර සැපයුම',
    ta: 'விடுதி, உணவகம், உணவு வழங்கல்',
  },
  'Hospitality management': { si: 'ආගන්තුක සත්කාර කළමනාකරණය', ta: 'விருந்தோம்பல் முகாமைத்துவம்' },
  Sports: { si: 'ක්‍රීඩා', ta: 'விளையாட்டு' },
  'Sports science': { si: 'ක්‍රීඩා විද්‍යාව', ta: 'விளையாட்டு அறிவியல்' },
  'Travel, tourism and leisure': {
    si: 'සංචාරය, සංචාරක කර්මාන්තය සහ විනෝදාස්වාදය',
    ta: 'பயணம், சுற்றுலா, ஓய்வு',
  },
  'Tourism management': { si: 'සංචාරක කළමනාකරණය', ta: 'சுற்றுலா முகாமைத்துவம்' },
  'Occupational health and safety': {
    si: 'වෘත්තීය සෞඛ්‍යය සහ ආරක්ෂාව',
    ta: 'தொழில்சார் சுகாதாரமும் பாதுகாப்பும்',
  },
  'Security services': { si: 'ආරක්ෂක සේවා', ta: 'பாதுகாப்புச் சேவைகள்' },
  'Transport services': { si: 'ප්‍රවාහන සේවා', ta: 'போக்குவரத்துச் சேவைகள்' },
  'Logistics and supply chain': {
    si: 'සැපයුම් දාමය සහ ලොජිස්ටික්ස්',
    ta: 'விநியோகச் சங்கிலியும் ஏற்பாட்டியலும்',
  },

  // Leisure reading
  'Biography and memoir': {
    si: 'චරිතාපදාන සහ ආත්ම කථා',
    ta: 'வாழ்க்கை வரலாறும் நினைவுக் குறிப்புகளும்',
  },
  'General knowledge': { si: 'සාමාන්‍ය දැනීම', ta: 'பொது அறிவு' },
};
