// URL slug from a title. Letters and digits in any script are kept, so
// Sinhala, Tamil or Arabic titles get a readable slug instead of an empty one.
const slugify = (text) => {
  const slug = text
    .toString()
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-') // spaces and underscores → hyphens
    .replace(/[^\p{L}\p{M}\p{N}-]/gu, '') // drop anything that isn't a letter, mark, digit or hyphen
    .replace(/--+/g, '-') // collapse multiple hyphens
    .replace(/^-|-$/g, '');
  // Titles made only of symbols still need something to link to.
  return slug || `item-${Date.now().toString(36)}`;
};

export default slugify;
