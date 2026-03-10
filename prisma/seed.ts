// Democracy Project — Database Seed Script
// Run: npx prisma db seed

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // ─── Achievements ───────────────────────────────────────────────
  const achievements = [
    // Participation
    { name: 'First Steps', description: 'Log in for the first time', icon: '👋', category: 'participation', rarity: 'common', threshold: 1, xpReward: 10 },
    { name: 'Identity', description: 'Complete your profile', icon: '🪪', category: 'participation', rarity: 'common', threshold: 1, xpReward: 25 },
    { name: 'Week Warrior', description: 'Log in 7 days in a row', icon: '🔥', category: 'participation', rarity: 'rare', threshold: 7, xpReward: 50 },
    { name: 'Monthly Commitment', description: 'Log in 30 days in a row', icon: '📅', category: 'participation', rarity: 'epic', threshold: 30, xpReward: 200 },
    { name: 'Rising Citizen', description: 'Reach level 5', icon: '⬆️', category: 'participation', rarity: 'rare', threshold: 5, xpReward: 100 },
    { name: 'Democracy Champion', description: 'Reach level 10', icon: '🏆', category: 'participation', rarity: 'epic', threshold: 10, xpReward: 500 },
    { name: 'Founding Citizen', description: 'Reach max level', icon: '🌟', category: 'participation', rarity: 'legendary', threshold: 20, xpReward: 2000 },

    // Proposals
    { name: 'Voice Heard', description: 'Create your first proposal', icon: '📝', category: 'proposals', rarity: 'common', threshold: 1, xpReward: 50 },
    { name: 'Active Proposer', description: 'Create 5 proposals', icon: '📋', category: 'proposals', rarity: 'rare', threshold: 5, xpReward: 100 },
    { name: 'Legislative Mind', description: 'Create 20 proposals', icon: '⚖️', category: 'proposals', rarity: 'epic', threshold: 20, xpReward: 500 },
    { name: 'Trending', description: 'Have a proposal reach trending status', icon: '📈', category: 'proposals', rarity: 'rare', threshold: 1, xpReward: 200 },

    // Voting
    { name: 'First Vote', description: 'Cast your first vote', icon: '🗳️', category: 'voting', rarity: 'common', threshold: 1, xpReward: 10 },
    { name: 'Active Voter', description: 'Cast 10 votes', icon: '✅', category: 'voting', rarity: 'common', threshold: 10, xpReward: 50 },
    { name: 'Dedicated Voter', description: 'Cast 50 votes', icon: '🏛️', category: 'voting', rarity: 'rare', threshold: 50, xpReward: 200 },
    { name: 'Century Voter', description: 'Cast 100 votes', icon: '💯', category: 'voting', rarity: 'epic', threshold: 100, xpReward: 500 },

    // Social
    { name: 'Contributor', description: 'Post your first comment', icon: '💬', category: 'social', rarity: 'common', threshold: 1, xpReward: 15 },
    { name: 'Debater', description: 'Post 20 comments', icon: '🗣️', category: 'social', rarity: 'rare', threshold: 20, xpReward: 100 },
    { name: 'Influencer', description: 'Gain 10 followers', icon: '👥', category: 'social', rarity: 'rare', threshold: 10, xpReward: 100 },
    { name: 'Leader', description: 'Gain 100 followers', icon: '🌐', category: 'social', rarity: 'epic', threshold: 100, xpReward: 500 },

    // Special
    { name: 'Verified Citizen', description: 'Complete government ID verification', icon: '🛡️', category: 'special', rarity: 'rare', threshold: 1, xpReward: 300 },
    { name: 'Expert', description: 'Get verified as a domain expert', icon: '🎓', category: 'special', rarity: 'epic', threshold: 1, xpReward: 500 },
    { name: 'Season Participant', description: 'Participate in a seasonal vote', icon: '🗓️', category: 'special', rarity: 'rare', threshold: 1, xpReward: 200 },
  ]

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { name: achievement.name },
      update: achievement,
      create: achievement,
    })
  }
  console.log(`  ✓ ${achievements.length} achievements seeded`)

  // ─── First Season ───────────────────────────────────────────────
  const season = await prisma.season.upsert({
    where: { id: 'season-1-2026' },
    update: {},
    create: {
      id: 'season-1-2026',
      number: 1,
      name: 'Season 1, 2026',
      startDate: new Date('2026-05-01T00:00:00Z'),
      endDate: new Date('2026-08-31T23:59:59Z'),
      incorporationStart: new Date('2026-08-15T00:00:00Z'),
      status: 'UPCOMING',
    },
  })
  console.log(`  ✓ Season "${season.name}" seeded`)

  // ─── Constitution Articles ──────────────────────────────────────
  const articles = [
    {
      id: 'art-1', number: 'Art. 1', title: 'Right to Dignity',
      text: 'All persons are born free and equal in dignity and rights. No person shall be subjected to discrimination based on race, gender, religion, political opinion, or any other condition.',
      titleGroup: 'Title I - Fundamental Rights and Freedoms', orderIndex: 1, status: 'ORIGINAL' as const,
    },
    {
      id: 'art-2', number: 'Art. 2', title: 'Right to Life and Security',
      text: 'Every person has the right to life, liberty, and security of person. No one shall be subjected to arbitrary detention or deprivation of liberty.',
      titleGroup: 'Title I - Fundamental Rights and Freedoms', orderIndex: 2, status: 'ORIGINAL' as const,
    },
    {
      id: 'art-3', number: 'Art. 3', title: 'Digital Rights and Privacy',
      text: 'Every citizen has the right to digital privacy, data protection, and freedom of expression in digital spaces. The government shall not conduct mass surveillance without judicial oversight.',
      titleGroup: 'Title I - Fundamental Rights and Freedoms', orderIndex: 3, status: 'INCORPORATED' as const,
      amendments: 1, lastAmended: 'Season 1, 2026',
    },
    {
      id: 'art-4', number: 'Art. 4', title: 'Right to Propose Laws',
      text: 'Every citizen has the right to propose, discuss, and vote on amendments to this constitution through the established democratic process.',
      titleGroup: 'Title II - Democratic Participation', orderIndex: 4, status: 'ORIGINAL' as const,
    },
    {
      id: 'art-5', number: 'Art. 5', title: 'Equal Vote',
      text: 'Every citizen shall have one vote of equal weight in all democratic proceedings. No mechanism shall alter the proportional value of any citizen\'s vote.',
      titleGroup: 'Title II - Democratic Participation', orderIndex: 5, status: 'ORIGINAL' as const,
    },
    {
      id: 'art-6', number: 'Art. 6', title: 'Seasonal Governance Cycles',
      text: 'The democratic process shall operate in seasonal cycles. Each cycle shall include a submission period, a deliberation period, and a voting period. Results shall be binding upon ratification.',
      titleGroup: 'Title II - Democratic Participation', orderIndex: 6, status: 'ORIGINAL' as const,
    },
    {
      id: 'art-7', number: 'Art. 7', title: 'Right to Transparent Governance',
      text: 'All governance processes, voting records (anonymized), and constitutional amendments shall be publicly auditable. Transparency is a fundamental right of every citizen.',
      titleGroup: 'Title III - Transparency and Accountability', orderIndex: 7, status: 'ORIGINAL' as const,
    },
    {
      id: 'art-8', number: 'Art. 8', title: 'Amendment Process',
      text: 'This constitution may be amended through the established governance hierarchy: Signal, Idea, Proposal, Legislative Package, and Seasonal Vote. Amendments require a simple majority in the seasonal vote.',
      titleGroup: 'Title III - Transparency and Accountability', orderIndex: 8, status: 'ORIGINAL' as const,
    },
  ]

  for (const article of articles) {
    await prisma.constitutionArticle.upsert({
      where: { id: article.id },
      update: article,
      create: article,
    })
  }
  console.log(`  ✓ ${articles.length} constitution articles seeded`)

  console.log('\nSeeding complete!')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
