-- Language an amendment was drafted in ("es" | "en").
ALTER TABLE "amendments" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'es';
