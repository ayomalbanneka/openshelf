/*
 * Writes the subject tree, curricula and curriculum subjects from
 * src/data/taxonomy.js. Safe to run again: everything is upserted by slug, and
 * categories or curricula an admin added by hand are left alone.
 *
 *   npm run db:seed:taxonomy
 */
import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { CURRICULA, CURRICULUM_SUBJECTS, flattenTree } from '../src/data/taxonomy.js';

const translationsOf = (item) => {
  const t = { ...(item.si && { si: item.si }), ...(item.ta && { ta: item.ta }) };
  return Object.keys(t).length ? t : undefined;
};

/**
 * The generated client must come from the current schema. After pulling the
 * taxonomy changes without `npm run db:generate`, Prisma fails with a puzzling
 * "Unknown argument `parentId`". Say what's actually wrong instead.
 */
function assertClientIsCurrent() {
  const fields = Prisma.CategoryScalarFieldEnum ?? {};
  if (!('iscedCode' in fields) || !Prisma.CurriculumScalarFieldEnum) {
    throw new Error(
      'The Prisma client is older than prisma/schema.prisma. Stop the dev server, then run ' +
        '`npm run db:generate` (and `npm run db:migrate` if the taxonomy migration is not applied yet), ' +
        'and seed again.'
    );
  }
}

export async function seedTaxonomy(prisma) {
  assertClientIsCurrent();
  const nodes = flattenTree();
  const idBySlug = new Map();

  // Parents come before their children in flattenTree's depth-first order.
  for (const node of nodes) {
    const data = {
      name: node.name,
      parentId: node.parentSlug ? idBySlug.get(node.parentSlug) : null,
      iscedCode: node.isced,
      sortOrder: node.sortOrder,
      aliases: node.aliases,
      translations: Object.keys(node.translations).length ? node.translations : undefined,
    };
    const row = await prisma.category.upsert({
      where: { slug: node.slug },
      update: data,
      create: { slug: node.slug, ...data },
      select: { id: true },
    });
    idBySlug.set(node.slug, row.id);
  }

  const curriculumIds = new Map();
  for (const [i, c] of CURRICULA.entries()) {
    const data = {
      name: c.name,
      shortName: c.shortName,
      awardingBody: c.body ?? null,
      country: c.country ?? null,
      region: c.region ?? null,
      levels: c.levels,
      translations: translationsOf(c),
      sortOrder: i,
    };
    const row = await prisma.curriculum.upsert({
      where: { slug: c.slug },
      update: data,
      create: { slug: c.slug, ...data },
      select: { id: true },
    });
    curriculumIds.set(c.slug, row.id);
  }

  const links = Object.entries(CURRICULUM_SUBJECTS).flatMap(([curriculum, subjects]) =>
    subjects.map((slug) => ({
      curriculumId: curriculumIds.get(curriculum),
      categoryId: idBySlug.get(slug),
    }))
  );
  const { count } = await prisma.curriculumSubject.createMany({
    data: links,
    skipDuplicates: true,
  });

  console.log(
    `Taxonomy: ${nodes.length} subject categories, ${CURRICULA.length} curricula, ${count} new curriculum subjects.`
  );
  return idBySlug;
}

// Run on its own: node prisma/seed-taxonomy.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  seedTaxonomy(prisma)
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
