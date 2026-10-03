-- CreateEnum
CREATE TYPE "VocdoniMode" AS ENUM ('LIVE', 'SIMULATED');

-- CreateEnum
CREATE TYPE "VocdoniElectionStatus" AS ENUM ('DRAFT', 'PUBLISHING', 'READY', 'PAUSED', 'ENDED', 'CANCELED', 'FAILED');

-- CreateEnum
CREATE TYPE "VocdoniBallotStatus" AS ENUM ('PENDING', 'RELAYED', 'CONFIRMED', 'FAILED');

-- CreateTable
CREATE TABLE "vocdoni_elections" (
    "id" TEXT NOT NULL,
    "mode" "VocdoniMode" NOT NULL DEFAULT 'SIMULATED',
    "proposalId" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "questionId" TEXT,
    "upstreamId" TEXT,
    "chainId" TEXT,
    "censusId" TEXT,
    "censusSize" INTEGER NOT NULL DEFAULT 0,
    "status" "VocdoniElectionStatus" NOT NULL DEFAULT 'DRAFT',
    "publishJobId" TEXT,
    "lastError" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "resultsJson" JSONB,
    "resultsSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vocdoni_elections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vocdoni_ballots" (
    "id" TEXT NOT NULL,
    "electionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "choice" INTEGER,
    "nullifier" TEXT,
    "jobId" TEXT,
    "status" "VocdoniBallotStatus" NOT NULL DEFAULT 'PENDING',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vocdoni_ballots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vocdoni_census_members" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "memberNumber" TEXT NOT NULL,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vocdoni_census_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vocdoni_vote_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "authToken" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vocdoni_vote_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_elections_proposalId_key" ON "vocdoni_elections"("proposalId");

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_elections_processId_key" ON "vocdoni_elections"("processId");

-- CreateIndex
CREATE INDEX "vocdoni_elections_status_idx" ON "vocdoni_elections"("status");

-- CreateIndex
CREATE INDEX "vocdoni_elections_mode_idx" ON "vocdoni_elections"("mode");

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_ballots_nullifier_key" ON "vocdoni_ballots"("nullifier");

-- CreateIndex
CREATE INDEX "vocdoni_ballots_electionId_idx" ON "vocdoni_ballots"("electionId");

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_ballots_electionId_userId_key" ON "vocdoni_ballots"("electionId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_census_members_userId_key" ON "vocdoni_census_members"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_census_members_memberNumber_key" ON "vocdoni_census_members"("memberNumber");

-- CreateIndex
CREATE INDEX "vocdoni_vote_sessions_expiresAt_idx" ON "vocdoni_vote_sessions"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "vocdoni_vote_sessions_userId_processId_key" ON "vocdoni_vote_sessions"("userId", "processId");

-- AddForeignKey
ALTER TABLE "vocdoni_elections" ADD CONSTRAINT "vocdoni_elections_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "proposals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocdoni_ballots" ADD CONSTRAINT "vocdoni_ballots_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "vocdoni_elections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocdoni_ballots" ADD CONSTRAINT "vocdoni_ballots_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocdoni_census_members" ADD CONSTRAINT "vocdoni_census_members_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocdoni_vote_sessions" ADD CONSTRAINT "vocdoni_vote_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
