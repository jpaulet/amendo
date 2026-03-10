export interface AchievementDef {
  id: string
  name: string
  description: string
  icon: string
  category: 'participation' | 'proposals' | 'voting' | 'social' | 'special'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  threshold: number
  xpReward: number
  checkType: 'proposals_created' | 'votes_cast' | 'comments_posted' | 'followers' | 'streak' | 'level' | 'proposals_trending' | 'manual'
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // Participation
  { id: 'first-login', name: 'First Steps', description: 'Log in for the first time', icon: '👋', category: 'participation', rarity: 'common', threshold: 1, xpReward: 10, checkType: 'manual' },
  { id: 'profile-complete', name: 'Identity', description: 'Complete your profile', icon: '🪪', category: 'participation', rarity: 'common', threshold: 1, xpReward: 25, checkType: 'manual' },
  { id: 'streak-7', name: 'Week Warrior', description: 'Log in 7 days in a row', icon: '🔥', category: 'participation', rarity: 'rare', threshold: 7, xpReward: 50, checkType: 'streak' },
  { id: 'streak-30', name: 'Monthly Commitment', description: 'Log in 30 days in a row', icon: '📅', category: 'participation', rarity: 'epic', threshold: 30, xpReward: 200, checkType: 'streak' },
  { id: 'level-5', name: 'Rising Citizen', description: 'Reach level 5', icon: '⬆️', category: 'participation', rarity: 'rare', threshold: 5, xpReward: 100, checkType: 'level' },
  { id: 'level-10', name: 'Democracy Champion', description: 'Reach level 10', icon: '🏆', category: 'participation', rarity: 'epic', threshold: 10, xpReward: 500, checkType: 'level' },
  { id: 'level-20', name: 'Founding Citizen', description: 'Reach max level', icon: '🌟', category: 'participation', rarity: 'legendary', threshold: 20, xpReward: 2000, checkType: 'level' },

  // Proposals
  { id: 'first-proposal', name: 'Voice Heard', description: 'Create your first proposal', icon: '📝', category: 'proposals', rarity: 'common', threshold: 1, xpReward: 50, checkType: 'proposals_created' },
  { id: 'proposals-5', name: 'Active Proposer', description: 'Create 5 proposals', icon: '📋', category: 'proposals', rarity: 'rare', threshold: 5, xpReward: 100, checkType: 'proposals_created' },
  { id: 'proposals-20', name: 'Legislative Mind', description: 'Create 20 proposals', icon: '⚖️', category: 'proposals', rarity: 'epic', threshold: 20, xpReward: 500, checkType: 'proposals_created' },
  { id: 'trending-proposal', name: 'Trending', description: 'Have a proposal reach trending status', icon: '📈', category: 'proposals', rarity: 'rare', threshold: 1, xpReward: 200, checkType: 'proposals_trending' },

  // Voting
  { id: 'first-vote', name: 'First Vote', description: 'Cast your first vote', icon: '🗳️', category: 'voting', rarity: 'common', threshold: 1, xpReward: 10, checkType: 'votes_cast' },
  { id: 'votes-10', name: 'Active Voter', description: 'Cast 10 votes', icon: '✅', category: 'voting', rarity: 'common', threshold: 10, xpReward: 50, checkType: 'votes_cast' },
  { id: 'votes-50', name: 'Dedicated Voter', description: 'Cast 50 votes', icon: '🏛️', category: 'voting', rarity: 'rare', threshold: 50, xpReward: 200, checkType: 'votes_cast' },
  { id: 'votes-100', name: 'Century Voter', description: 'Cast 100 votes', icon: '💯', category: 'voting', rarity: 'epic', threshold: 100, xpReward: 500, checkType: 'votes_cast' },

  // Social
  { id: 'first-comment', name: 'Contributor', description: 'Post your first comment', icon: '💬', category: 'social', rarity: 'common', threshold: 1, xpReward: 15, checkType: 'comments_posted' },
  { id: 'comments-20', name: 'Debater', description: 'Post 20 comments', icon: '🗣️', category: 'social', rarity: 'rare', threshold: 20, xpReward: 100, checkType: 'comments_posted' },
  { id: 'followers-10', name: 'Influencer', description: 'Gain 10 followers', icon: '👥', category: 'social', rarity: 'rare', threshold: 10, xpReward: 100, checkType: 'followers' },
  { id: 'followers-100', name: 'Leader', description: 'Gain 100 followers', icon: '🌐', category: 'social', rarity: 'epic', threshold: 100, xpReward: 500, checkType: 'followers' },

  // Special
  { id: 'verified-citizen', name: 'Verified Citizen', description: 'Complete government ID verification', icon: '🛡️', category: 'special', rarity: 'rare', threshold: 1, xpReward: 300, checkType: 'manual' },
  { id: 'expert-verified', name: 'Expert', description: 'Get verified as a domain expert', icon: '🎓', category: 'special', rarity: 'epic', threshold: 1, xpReward: 500, checkType: 'manual' },
  { id: 'season-participant', name: 'Season Participant', description: 'Participate in a seasonal vote', icon: '🗓️', category: 'special', rarity: 'rare', threshold: 1, xpReward: 200, checkType: 'manual' },
]
