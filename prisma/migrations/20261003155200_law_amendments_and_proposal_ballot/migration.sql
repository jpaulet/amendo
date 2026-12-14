-- CreateEnum
CREATE TYPE "AmendmentStatus" AS ENUM ('ABIERTA', 'EN_VOTACION', 'APROBADA', 'RECHAZADA', 'RETIRADA');

-- AlterTable
ALTER TABLE "proposals" ADD COLUMN     "ballot" JSONB;

-- CreateTable
CREATE TABLE "law_articles" (
    "id" TEXT NOT NULL,
    "lawId" TEXT NOT NULL,
    "lawTitle" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "titleGroup" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "boeUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "law_articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "law_article_versions" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "amendmentId" TEXT,
    "authorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "law_article_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amendments" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "proposedText" TEXT NOT NULL,
    "baseVersion" INTEGER NOT NULL,
    "baseText" TEXT NOT NULL,
    "ballot" JSONB,
    "status" "AmendmentStatus" NOT NULL DEFAULT 'ABIERTA',
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "downvotes" INTEGER NOT NULL DEFAULT 0,
    "votingOpenedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "amendments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amendment_votes" (
    "id" TEXT NOT NULL,
    "voteType" "VoteType" NOT NULL,
    "userId" TEXT NOT NULL,
    "amendmentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "amendment_votes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amendment_comments" (
    "id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amendmentId" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "amendment_comments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "law_articles_lawId_orderIndex_idx" ON "law_articles"("lawId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "law_articles_lawId_number_key" ON "law_articles"("lawId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "law_article_versions_amendmentId_key" ON "law_article_versions"("amendmentId");

-- CreateIndex
CREATE UNIQUE INDEX "law_article_versions_articleId_version_key" ON "law_article_versions"("articleId", "version");

-- CreateIndex
CREATE INDEX "amendments_articleId_status_idx" ON "amendments"("articleId", "status");

-- CreateIndex
CREATE INDEX "amendments_status_createdAt_idx" ON "amendments"("status", "createdAt");

-- CreateIndex
CREATE INDEX "amendment_votes_amendmentId_idx" ON "amendment_votes"("amendmentId");

-- CreateIndex
CREATE UNIQUE INDEX "amendment_votes_userId_amendmentId_key" ON "amendment_votes"("userId", "amendmentId");

-- CreateIndex
CREATE INDEX "amendment_comments_amendmentId_createdAt_idx" ON "amendment_comments"("amendmentId", "createdAt");

-- AddForeignKey
ALTER TABLE "law_article_versions" ADD CONSTRAINT "law_article_versions_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "law_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "law_article_versions" ADD CONSTRAINT "law_article_versions_amendmentId_fkey" FOREIGN KEY ("amendmentId") REFERENCES "amendments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "law_article_versions" ADD CONSTRAINT "law_article_versions_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendments" ADD CONSTRAINT "amendments_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "law_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendments" ADD CONSTRAINT "amendments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendment_votes" ADD CONSTRAINT "amendment_votes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendment_votes" ADD CONSTRAINT "amendment_votes_amendmentId_fkey" FOREIGN KEY ("amendmentId") REFERENCES "amendments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendment_comments" ADD CONSTRAINT "amendment_comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendment_comments" ADD CONSTRAINT "amendment_comments_amendmentId_fkey" FOREIGN KEY ("amendmentId") REFERENCES "amendments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amendment_comments" ADD CONSTRAINT "amendment_comments_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "amendment_comments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
