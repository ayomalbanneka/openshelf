import prisma from '../config/prisma.js';
import { Prisma } from '@prisma/client';
import slugify from '../utils/slugify.js';
import { uploadFile, deleteFile } from './storage.service.js';
import { validateFileBytes } from '../utils/validateFileBytes.js';
import { paginate, paginateMeta } from '../utils/pagination.js';
import {
  emailQueue,
  searchQueue,
  thumbnailQueue,
  notifyQueue,
  scanQueue,
} from '../queues/queues.js';
import * as badgeService from './badge.service.js';
import { categorySubtreeIds, categoryIn, isLevel } from './taxonomy.service.js';

// List
// Sort orders for the standard (non-search) path. Search results stay ranked by relevance.
const SORTS = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  popular: { viewCount: 'desc' },
  title: { title: 'asc' },
};

// Fields the catalogue shows for level and curriculum.
const CURRICULUM_SELECT = {
  select: { id: true, slug: true, name: true, shortName: true, translations: true },
};

const list = async ({
  type,
  category,
  language,
  level,
  curriculum,
  search,
  sort,
  subject,
  year,
  page = 1,
  limit = 20,
}) => {
  const { page: safePage, limit: safeLimit, skip, take } = paginate({ page, limit });

  // A subject area includes everything filed under it: "Natural sciences"
  // finds Physics, and "Mathematics" finds Combined mathematics.
  const categoryIds = category ? await categorySubtreeIds(String(category)) : null;
  if (categoryIds && categoryIds.length === 0) {
    return { data: [], meta: paginateMeta(0, safePage, safeLimit) };
  }
  const safeLevel = isLevel(level) ? level : undefined;

  // ── Full-text search path
  if (search && search.trim().length > 0) {
    const term = search.trim();

    // Build optional filter fragments
    const typeFilter = type ? Prisma.sql`AND r.type::text = ${type}` : Prisma.empty;
    const langFilter = language ? Prisma.sql`AND r.language = ${language}` : Prisma.empty;
    const categoryFilter = categoryIds ? Prisma.sql`AND ${categoryIn(categoryIds)}` : Prisma.empty;
    const levelFilter = safeLevel ? Prisma.sql`AND r.level::text = ${safeLevel}` : Prisma.empty;
    const curriculumFilter = curriculum
      ? Prisma.sql`AND r."curriculumId" = (SELECT id FROM curricula WHERE slug = ${String(curriculum)} LIMIT 1)`
      : Prisma.empty;

    // Use raw SQL for full-text search with ranking
    const searchResults = await prisma.$queryRaw`
    SELECT
      r.id,
      r.title,
      r.slug,
      r.description,
      r.type::text as type,
      r.language,
      r."fileUrl",
      r."fileSize",
      r."mimeType",
      r."thumbnailUrl",
      r."pageCount",
      r.duration,
      r."isPublished",
      r."publishedAt",
      r.author,
      r.publisher,
      r.isbn,
      r.edition,
      r."publicationYear",
      r."viewCount",
      r."downloadCount",
      r."uploadedById",
      r."categoryId",
      r."createdAt",
      r."updatedAt",
      ts_rank(r.search_vector, plainto_tsquery('english', ${term})) as rank
        FROM resources r
        WHERE
          r."isPublished" = true
          AND r.search_vector @@ plainto_tsquery('english', ${term})
          ${typeFilter}
          ${langFilter}
          ${categoryFilter}
          ${levelFilter}
          ${curriculumFilter}
        ORDER BY rank DESC
        LIMIT ${take}
        OFFSET ${skip}`;

    const countResult = await prisma.$queryRaw`
      SELECT COUNT(*) as total
      FROM resources r
      WHERE
        r."isPublished" = true
        AND r.search_vector @@ plainto_tsquery('english', ${term})
        ${typeFilter}
        ${langFilter}
        ${categoryFilter}
        ${levelFilter}
        ${curriculumFilter}
    `;

    const total = Number(countResult[0]?.total ?? 0);

    // Enrich results with relations
    const ids = searchResults.map((r) => r.id);
    const enriched = await prisma.resource.findMany({
      where: { id: { in: ids } },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        curriculum: CURRICULUM_SELECT,
        uploadedBy: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
        examPaper: { select: { subject: true, year: true, grade: true, examType: true } },
        _count: { select: { reviews: true, bookmarks: true } },
      },
    });

    // Re-sort enriched results to match the rank order from the raw query
    const ranked = ids.map((id) => enriched.find((r) => r.id === id)).filter(Boolean);

    return {
      data: ranked,
      meta: paginateMeta(total, safePage, safeLimit),
    };
  }

  // Standard filter path (no search term)
  // Exam paper filters: subject (partial, case-insensitive) and year.
  const examYear = Number.parseInt(year, 10);
  const examFilter = {
    ...(subject && { subject: { contains: String(subject).trim(), mode: 'insensitive' } }),
    ...(Number.isInteger(examYear) && { year: examYear }),
  };

  const where = {
    isPublished: true,
    ...(type && { type }),
    ...(language && { language }),
    ...(categoryIds && { categoryId: { in: categoryIds } }),
    ...(safeLevel && { level: safeLevel }),
    ...(curriculum && { curriculum: { slug: String(curriculum) } }),
    ...(Object.keys(examFilter).length > 0 && { examPaper: { is: examFilter } }),
  };

  const [data, total] = await Promise.all([
    prisma.resource.findMany({
      where,
      skip,
      take,
      orderBy: [SORTS[sort] ?? SORTS.newest, { id: 'asc' }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        curriculum: CURRICULUM_SELECT,
        uploadedBy: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
        examPaper: { select: { subject: true, year: true, grade: true, examType: true } },
        _count: { select: { reviews: true, bookmarks: true } },
      },
    }),
    prisma.resource.count({ where }),
  ]);

  return {
    data,
    meta: paginateMeta(total, safePage, safeLimit),
  };
};

// ── Get one ───────────────────────────────────────────────────
const getOne = async (slug) => {
  const resource = await prisma.resource.findUnique({
    where: { slug },
    include: {
      category: {
        include: { parent: { select: { id: true, name: true, slug: true, translations: true } } },
      },
      curriculum: CURRICULUM_SELECT,
      uploadedBy: { select: { id: true, name: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      examPaper: true,
      lessons: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { reviews: true, bookmarks: true } },
    },
  });

  if (!resource) {
    const err = new Error('Resource not found');
    err.status = 404;
    throw err;
  }

  prisma.resource
    .update({
      where: { id: resource.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => {});

  return resource;
};

// ── Create ────────────────────────────────────────────────────
const create = async (data, files, userId) => {
  const {
    title,
    description,
    type,
    language = 'en',
    pageCount,
    duration,
    author,
    publisher,
    isbn,
    edition,
    publicationYear,
    categoryId,
    level,
    curriculumId,
    tagIds = [],
    lessons,
    examSubject,
    examYear,
    examGrade,
    examInstitution,
    examType,
  } = data;

  const isCourse = type === 'COURSE';
  const uploadedFiles = Array.isArray(files) ? files : [];

  const thumbnailFile = uploadedFiles.find((f) => f.fieldname === 'thumbnail');
  const mainFile = uploadedFiles.find((f) => f.fieldname === 'file');

  if (!isCourse && !mainFile) {
    const err = new Error('File is required');
    err.status = 400;
    throw err;
  }

  if (mainFile) await validateFileBytes(mainFile.buffer, 'file');
  if (thumbnailFile) await validateFileBytes(thumbnailFile.buffer, 'thumbnail');

  if (isCourse && lessons) {
    const lessonFiles = uploadedFiles.filter((f) => f.fieldname.startsWith('lessonFile_'));
    await Promise.all(lessonFiles.map((f) => validateFileBytes(f.buffer, f.fieldname)));
  }
  if (isCourse && !lessons) {
    const err = new Error('Course must have at least one lesson');
    err.status = 400;
    throw err;
  }

  // Upload thumbnail raw — worker will compress and replace it
  let thumbnailUrl = null;
  if (thumbnailFile) {
    thumbnailUrl = await uploadFile(thumbnailFile, 'resources/thumbnails');
  }

  let fileUrl = 'course-content';
  let fileSize = 0;
  let mimeType = 'application/octet-stream';

  if (mainFile) {
    fileUrl = await uploadFile(mainFile, `resources/${type.toLowerCase()}`);
    fileSize = mainFile.size;
    mimeType = mainFile.mimetype;
  }

  let slug = slugify(title);
  const existing = await prisma.resource.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  const parsedTagIds = Array.isArray(tagIds) ? tagIds : tagIds ? JSON.parse(tagIds) : [];

  const resource = await prisma.resource.create({
    data: {
      title,
      slug,
      description,
      type,
      language,
      fileUrl,
      fileSize,
      mimeType,
      thumbnailUrl,
      pageCount: pageCount ? Number(pageCount) : null,
      duration: duration ? Number(duration) : null,
      publicationYear: publicationYear ? Number(publicationYear) : null,
      author,
      publisher,
      isbn,
      edition,
      uploadedById: userId,
      categoryId,
      level: level || null,
      curriculumId: curriculumId || null,
      isPublished: false,
      examPaper:
        type === 'EXAM_PAPER' && examSubject && examYear
          ? {
              create: {
                subject: String(examSubject).trim(),
                year: Number(examYear),
                grade: examGrade || null,
                institution: examInstitution || null,
                ...(examType && { examType }),
              },
            }
          : undefined,
      tags: parsedTagIds.length
        ? { create: parsedTagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })) }
        : undefined,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      curriculum: CURRICULUM_SELECT,
      uploadedBy: { select: { id: true, name: true } },
      tags: { include: { tag: true } },
    },
  });

  // Queue search indexing — non-blocking
  await searchQueue.add('upsert', { type: 'UPSERT', resourceId: resource.id });

  if (mainFile) {
    await scanQueue.add(
      'scan-upload',
      {
        resourceId: resource.id,
        fileUrl: fileUrl,
      },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
      }
    );
  }

  // Queue thumbnail compression — non-blocking
  if (thumbnailFile) {
    await thumbnailQueue.add('compress', {
      resourceId: resource.id,
      buffer: Array.from(thumbnailFile.buffer),
      originalName: thumbnailFile.originalname,
    });
  }

  if (isCourse && lessons) {
    const lessonsMeta = JSON.parse(lessons);
    await Promise.all(
      lessonsMeta.map(async (meta, i) => {
        const lessonFile = uploadedFiles.find((f) => f.fieldname === `lessonFile_${i}`);
        if (!lessonFile) {
          return prisma.lesson.create({
            data: {
              title: meta.title || `Lesson ${i + 1}`,
              sortOrder: i,
              duration: meta.duration || null,
              fileUrl: 'pending',
              resourceId: resource.id,
            },
          });
        }
        const lessonFileUrl = await uploadFile(lessonFile, 'resources/course/lessons');
        return prisma.lesson.create({
          data: {
            title: meta.title || `Lesson ${i + 1}`,
            sortOrder: i,
            duration: meta.duration || null,
            fileUrl: lessonFileUrl,
            fileSize: lessonFile.size,
            mimeType: lessonFile.mimetype,
            resourceId: resource.id,
          },
        });
      })
    );
  }

  return resource;
};

// ── Update ────────────────────────────────────────────────────
const update = async (slug, data, requestingUser) => {
  const resource = await prisma.resource.findUnique({ where: { slug } });

  if (!resource) {
    const err = new Error('Resource not found');
    err.status = 404;
    throw err;
  }

  const isOwner = resource.uploadedById === requestingUser.id;
  const isPrivileged = ['ADMIN', 'MODERATOR'].includes(requestingUser.role);

  if (!isOwner && !isPrivileged) {
    const err = new Error('Access denied');
    err.status = 403;
    throw err;
  }

  const {
    title,
    description,
    language,
    categoryId,
    level,
    curriculumId,
    author,
    publisher,
    isbn,
    edition,
    publicationYear,
  } = data;

  const updated = await prisma.resource.update({
    where: { id: resource.id },
    data: {
      ...(title && { title, slug: slugify(title) }),
      description,
      language,
      categoryId,
      // An empty string clears the field; leaving it out keeps the current value.
      ...(level !== undefined && { level: level || null }),
      ...(curriculumId !== undefined && { curriculumId: curriculumId || null }),
      author,
      publisher,
      isbn,
      edition,
      publicationYear: publicationYear ? Number(publicationYear) : undefined,
    },
  });

  await searchQueue.add('upsert', { type: 'UPSERT', resourceId: updated.id });
  return updated;
};

// ── Publish ───────────────────────────────────────────────────
const publishById = async (id) => {
  const resource = await prisma.resource.findUnique({ where: { id } });
  if (!resource) {
    const err = new Error('Resource not found');
    err.status = 404;
    throw err;
  }

  const updated = await prisma.resource.update({
    where: { id: resource.id },
    data: { isPublished: true, publishedAt: new Date() },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
      uploadedBy: { select: { email: true, name: true } },
    },
  });

  // Queue search index update
  await searchQueue.add('upsert', { type: 'UPSERT', resourceId: updated.id });

  // Queue email notification
  if (updated.uploadedBy?.email) {
    await emailQueue.add('resource-published', {
      type: 'RESOURCE_PUBLISHED',
      payload: { to: updated.uploadedBy.email, title: updated.title },
    });
  }

  // Queue in-app notification
  await notifyQueue.add('resource-published', {
    userId: resource.uploadedById,
    type: 'RESOURCE_PUBLISHED',
    title: 'Your resource was published 🎉',
    body: `"${resource.title}" is now live on OpenShelf.`,
    link: `/resources/${resource.slug}`,
  });

  await badgeService.evaluateAndAward(resource.uploadedById);

  return updated;
};

const publish = async (slug) => {
  const resource = await prisma.resource.findUnique({ where: { slug } });

  if (!resource) {
    const err = new Error('Resource not found');
    err.status = 404;
    throw err;
  }

  return publishById(resource.id);
};

// ── Delete ────────────────────────────────────────────────────
const remove = async (slug, requestingUser) => {
  const resource = await prisma.resource.findUnique({ where: { slug } });
  if (!resource) {
    const err = new Error('Resource not found');
    err.status = 404;
    throw err;
  }

  const isOwner = resource.uploadedById === requestingUser.id;
  const isPrivileged = ['ADMIN', 'MODERATOR'].includes(requestingUser.role);

  if (!isOwner && !isPrivileged) {
    const err = new Error('Access denied');
    err.status = 403;
    throw err;
  }

  await deleteFile(resource.fileUrl);
  await prisma.resource.delete({ where: { id: resource.id } });

  await searchQueue.add('delete', { type: 'DELETE', resourceId: resource.id });

  return { message: 'Resource deleted' };
};

export { list, getOne, create, update, publish, publishById, remove };
