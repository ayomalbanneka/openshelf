-- CreateEnum
CREATE TYPE "EducationLevel" AS ENUM ('PRIMARY', 'LOWER_SECONDARY', 'UPPER_SECONDARY', 'PRE_UNIVERSITY', 'VOCATIONAL', 'UNDERGRADUATE', 'POSTGRADUATE', 'GENERAL');

-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "iscedCode" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "translations" JSONB;

-- AlterTable
ALTER TABLE "resources" ADD COLUMN     "curriculumId" TEXT,
ADD COLUMN     "level" "EducationLevel";

-- CreateTable
CREATE TABLE "curricula" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "awardingBody" TEXT,
    "country" TEXT,
    "region" TEXT,
    "levels" "EducationLevel"[],
    "translations" JSONB,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "curricula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum_subjects" (
    "curriculumId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "curriculum_subjects_pkey" PRIMARY KEY ("curriculumId","categoryId")
);

-- CreateIndex
CREATE UNIQUE INDEX "curricula_slug_key" ON "curricula"("slug");

-- CreateIndex
CREATE INDEX "curricula_country_idx" ON "curricula"("country");

-- CreateIndex
CREATE INDEX "curriculum_subjects_categoryId_idx" ON "curriculum_subjects"("categoryId");

-- CreateIndex
CREATE INDEX "categories_parentId_idx" ON "categories"("parentId");

-- CreateIndex
CREATE INDEX "resources_level_idx" ON "resources"("level");

-- CreateIndex
CREATE INDEX "resources_curriculumId_idx" ON "resources"("curriculumId");

-- AddForeignKey
ALTER TABLE "curriculum_subjects" ADD CONSTRAINT "curriculum_subjects_curriculumId_fkey" FOREIGN KEY ("curriculumId") REFERENCES "curricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum_subjects" ADD CONSTRAINT "curriculum_subjects_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_curriculumId_fkey" FOREIGN KEY ("curriculumId") REFERENCES "curricula"("id") ON DELETE SET NULL ON UPDATE CASCADE;
