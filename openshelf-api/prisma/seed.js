import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { seedTaxonomy } from './seed-taxonomy.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding...');

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const demoPassword = process.env.SEED_DEMO_PASSWORD;

  if (!adminPassword || !demoPassword) {
    throw new Error(
      'SEED_ADMIN_PASSWORD and SEED_DEMO_PASSWORD must be set in your .env before seeding.'
    );
  }

  // Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@openshelf.dev' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@openshelf.dev',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'ADMIN',
      country: 'LK',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'demo@openshelf.dev' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@openshelf.dev',
      passwordHash: await bcrypt.hash(demoPassword, 12),
      role: 'USER',
      bio: 'A curious reader from Sri Lanka.',
      country: 'LK',
    },
  });

  // Subject areas, curricula and the subjects each exam offers.
  // "academic" predates the subject tree; it stays so older resources keep their category.
  const ACADEMIC_NAMES = { si: 'ශාස්ත්‍රීය', ta: 'கல்விசார்' };
  const categoryIds = await seedTaxonomy(prisma);
  await prisma.category.upsert({
    where: { slug: 'academic' },
    update: { translations: ACADEMIC_NAMES },
    create: {
      name: 'Academic',
      slug: 'academic',
      description: 'Textbooks, research papers and courses',
      sortOrder: 100,
      translations: ACADEMIC_NAMES,
    },
  });

  // Tags
  const tagNames = ['classic', 'beginner', 'advanced', 'free', 'popular'];
  for (const name of tagNames) {
    await prisma.tag.upsert({
      where: { slug: name },
      update: {},
      create: { name, slug: name },
    });
  }

  // A sample book resource
  await prisma.resource.upsert({
    where: { slug: 'introduction-to-algorithms' },
    update: {},
    create: {
      title: 'Introduction to algorithms',
      slug: 'introduction-to-algorithms',
      description: 'A comprehensive guide to algorithms and data structures.',
      type: 'BOOK',
      language: 'en',
      fileUrl: 'https://storage.openshelf.dev/books/intro-algorithms.pdf',
      pageCount: 1292,
      author: 'Thomas H. Cormen',
      publisher: 'MIT Press',
      publicationYear: 2009,
      isPublished: true,
      publishedAt: new Date(),
      uploadedById: admin.id,
      categoryId: categoryIds.get('computer-science'),
      level: 'UNDERGRADUATE',
    },
  });

  // A sample club
  const club = await prisma.club.upsert({
    where: { slug: 'classic-readers' },
    update: {},
    create: {
      name: 'Classic readers',
      slug: 'classic-readers',
      description: 'A club for lovers of classic literature.',
      isPublic: true,
      createdById: admin.id,
    },
  });

  // Add both users as members
  await prisma.clubMember.upsert({
    where: { clubId_userId: { clubId: club.id, userId: admin.id } },
    update: {},
    create: { clubId: club.id, userId: admin.id, role: 'OWNER' },
  });

  await prisma.clubMember.upsert({
    where: { clubId_userId: { clubId: club.id, userId: user.id } },
    update: {},
    create: { clubId: club.id, userId: user.id, role: 'MEMBER' },
  });

  console.log('Seed complete.');
  console.log('  Admin →  admin@openshelf.dev (password from SEED_ADMIN_PASSWORD)');
  console.log('  User  →  demo@openshelf.dev  (password from SEED_DEMO_PASSWORD)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
