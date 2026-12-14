-- Per-bucket counter of paid AI calls (see lib/ai/quota.ts).
CREATE TABLE "ai_usage" (
    "bucket" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_usage_pkey" PRIMARY KEY ("bucket")
);
