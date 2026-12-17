import prisma from '../config/prisma.js';
import { Prisma } from '@prisma/client';
import { LEVELS, LEVEL_VALUES } from '../data/taxonomy.js';
import { LANGUAGES, LANGUAGE_CODES } from '../data/languages.js';

const levelOut = ({ si, ta, ...level }) => ({
  ...level,
  translations: { ...(si && { si }), ...(ta && { ta }) },
});

/**
 * Everything the pickers and filters need in one response: levels,
 * curricula (with the subjects each offers), the full category tree as a flat
 * list (parentId links it), and resource languages.
 */
const getTaxonomy = async () => {
  const [categories, curricula] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        iscedCode: true,
        aliases: true,
        translations: true,
      },
    }),
    prisma.curriculum.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        slug: true,
        name: true,
        shortName: true,
        awardingBody: true,
        country: true,
        region: true,
        levels: true,
        translations: true,
        subjects: { select: { categoryId: true } },
      },
    }),
  ]);

  return {
    levels: LEVELS.map(levelOut),
    curricula: curricula.map(({ subjects, ...c }) => ({
      ...c,
      subjectIds: subjects.map((s) => s.categoryId),
    })),
    categories,
    languages: LANGUAGES,
  };
};

/** Ids of the category with this slug and everything below it; empty if no such slug. */
const categorySubtreeIds = async (slug) => {
  const rows = await prisma.$queryRaw`
    WITH RECURSIVE tree AS (
      SELECT id FROM categories WHERE slug = ${slug}
      UNION ALL
      SELECT c.id FROM categories c JOIN tree ON c."parentId" = tree.id
    )
    SELECT id FROM tree`;
  return rows.map((r) => r.id);
};

/** Slugs from the top of the tree down to this category, for search filters. */
const categoryPath = async (categoryId) => {
  if (!categoryId) return [];
  const rows = await prisma.$queryRaw`
    WITH RECURSIVE up AS (
      SELECT id, slug, "parentId", 0 AS depth FROM categories WHERE id = ${categoryId}
      UNION ALL
      SELECT c.id, c.slug, c."parentId", up.depth + 1
      FROM categories c JOIN up ON c.id = up."parentId"
      WHERE up.depth < 10
    )
    SELECT slug FROM up ORDER BY depth DESC`;
  return rows.map((r) => r.slug);
};

const isLevel = (v) => LEVEL_VALUES.includes(v);
const isLanguage = (v) => LANGUAGE_CODES.has(v);

/** SQL fragment matching resources in any of these categories. */
const categoryIn = (ids) => Prisma.sql`r."categoryId" IN (${Prisma.join(ids)})`;

export { getTaxonomy, categorySubtreeIds, categoryPath, isLevel, isLanguage, categoryIn };
