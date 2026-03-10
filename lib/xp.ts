// XP rewards for different actions
export const XP_REWARDS = {
  SIGNAL_CREATED: 10,
  SIGNAL_SUPPORTED: 3,
  PROPOSAL_CREATED: 50,
  VOTE_CAST: 10,
  COMMENT_POSTED: 15,
  PROPOSAL_SHARED: 5,
  ACHIEVEMENT_EARNED: 0, // varies per achievement
  PROFILE_COMPLETED: 25,
  FIRST_LOGIN: 10,
  DAILY_LOGIN: 5,
  STREAK_BONUS: 10, // per day of streak
} as const

// Level thresholds (XP needed to reach each level)
export const LEVEL_THRESHOLDS = [
  0,     // Level 1: 0 XP
  100,   // Level 2: 100 XP
  300,   // Level 3: 300 XP
  600,   // Level 4: 600 XP
  1000,  // Level 5: 1000 XP
  1500,  // Level 6: 1500 XP
  2200,  // Level 7: 2200 XP
  3000,  // Level 8: 3000 XP
  4000,  // Level 9: 4000 XP
  5500,  // Level 10: 5500 XP
  7500,  // Level 11: 7500 XP
  10000, // Level 12: 10000 XP
  13000, // Level 13
  17000, // Level 14
  22000, // Level 15
  28000, // Level 16
  35000, // Level 17
  43000, // Level 18
  52000, // Level 19
  65000, // Level 20 (max)
] as const

export function calculateLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1
  }
  return 1
}

export function xpToNextLevel(xp: number): { current: number; needed: number; progress: number } {
  const level = calculateLevel(xp)
  if (level >= LEVEL_THRESHOLDS.length) return { current: xp, needed: 0, progress: 100 }
  const currentThreshold = LEVEL_THRESHOLDS[level - 1]
  const nextThreshold = LEVEL_THRESHOLDS[level]
  const current = xp - currentThreshold
  const needed = nextThreshold - currentThreshold
  return { current, needed, progress: Math.round((current / needed) * 100) }
}

export function getLevelTitle(level: number): string {
  if (level <= 2) return 'Newcomer'
  if (level <= 4) return 'Participant'
  if (level <= 6) return 'Active Citizen'
  if (level <= 8) return 'Civic Leader'
  if (level <= 10) return 'Democracy Champion'
  if (level <= 13) return 'Constitutional Scholar'
  if (level <= 16) return 'Legislative Architect'
  if (level <= 18) return 'Democracy Veteran'
  return 'Founding Citizen'
}
