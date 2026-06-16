export interface Profile {
  id: string
  username: string
  reputation_score: number
  accuracy_score: number
  insight_score: number
  tier: Tier
  created_at: string
  bio?: string
  avatar_url?: string | null
  notification_prefs?: NotificationPrefs
}

export type Tier = 'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND' | 'LEGEND'

export interface Tournament {
  id: string
  external_id: string
  name: string
  region: string
  season: string
  is_active: boolean
}

export type MatchStatus = 'UPCOMING' | 'LIVE' | 'FINISHED' | 'CANCELLED'

export interface Match {
  id: string
  external_id: string
  tournament_id: string
  home_team: string
  away_team: string
  kickoff_at: string
  home_score: number | null
  away_score: number | null
  first_scorer: string | null
  status: MatchStatus
  home_win_prob: number | null
  away_win_prob: number | null
  draw_prob: number | null
  minute?: number | null
  round?: string
}

export type Market = 'WINNER' | 'SCORELINE' | 'FIRST_SCORER' | 'TOURNAMENT_WINNER'
export type PredictionStatus = 'PENDING' | 'LOCKED' | 'RESOLVED' | 'VOID'

export interface Prediction {
  id: string
  user_id: string
  match_id: string
  market: Market
  predicted_value: string
  reasoning: string
  tags: string[]
  status: PredictionStatus
  is_correct: boolean | null
  points_earned: number | null
  upset_multiplier: number
  early_multiplier: number
  insight_multiplier: number
  upvotes: number
  downvotes: number
  created_at: string
  profiles?: Profile
  matches?: Match
}

export type VoteType = 'UPVOTE' | 'DOWNVOTE'

export interface Vote {
  id: string
  user_id: string
  prediction_id: string
  type: VoteType
}

export interface Comment {
  id: string
  user_id: string
  prediction_id: string
  parent_id: string | null
  content: string
  created_at: string
  profiles?: Profile
  replies?: Comment[]
}

export interface Badge {
  id: string
  key: string
  name: string
  description: string
}

export interface UserBadge {
  user_id: string
  badge_id: string
  awarded_at: string
  badges?: Badge
}

export interface LeaderboardUser extends Profile {
  prediction_count: number
  accuracy_pct: number
  points_period: number
}

export interface ProfileStats {
  totalPredictions: number
  correctCount: number
  accuracyPct: string
  totalPointsEarned: number
  bestMarket: string
  longestStreak: number
  upsetCalls: number
  tournamentsActive: number
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  body: string
  is_read: boolean
  link: string | null
  created_at: string
}

export type NotificationType =
  | 'PREDICTION_CORRECT'
  | 'PREDICTION_WRONG'
  | 'UPVOTED'
  | 'COMMENTED'
  | 'BADGE_AWARDED'
  | 'TIER_UPGRADE'
  | 'MATCH_STARTING'
  | 'PREDICTION_LOCKING'

export interface NotificationPrefs {
  resolved: boolean
  upvoted: boolean
  commented: boolean
  matchStarting: boolean
  badge: boolean
  tierUpgrade: boolean
}

export interface TournamentFollow {
  user_id: string
  tournament_id: string
  created_at: string
}
