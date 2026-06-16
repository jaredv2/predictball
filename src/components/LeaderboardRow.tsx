import { Link } from 'react-router-dom'
import ReputationBadge from './ReputationBadge'
import type { LeaderboardUser } from '../types'

const rankColors = ['border-l-primary', 'border-l-[#888888]', 'border-l-[#CD7F32]']

export default function LeaderboardRow({
  user,
  rank,
}: {
  user: LeaderboardUser
  rank: number
}) {
  return (
    <Link
      to={`/profile/${user.id}`}
      className={`flex items-center gap-4 border border-border bg-surface p-3 hover:border-primary transition-colors border-l-4 ${rank < 3 ? rankColors[rank] : 'border-l-border'}`}
    >
      <span className={`text-lg font-extrabold w-8 text-center ${rank < 3 ? 'text-primary' : 'text-text-secondary'}`}>
        {rank + 1}
      </span>

      <div className="w-10 h-10 bg-primary text-bg flex items-center justify-center font-bold text-sm shrink-0">
        {user.username.slice(0, 2).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate">{user.username}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <ReputationBadge tier={user.tier} size="sm" />
          <span className="text-[10px] text-text-secondary hidden sm:inline">{user.prediction_count} preds</span>
        </div>
      </div>

      <div className="hidden sm:block text-right">
        <div className="text-xs text-text-secondary">{user.accuracy_pct.toFixed(1)}%</div>
        <div className="text-[10px] text-text-secondary uppercase tracking-wider">accuracy</div>
      </div>

      <div className="text-right">
        <div className="text-sm font-bold text-primary">{user.reputation_score.toFixed(0)}</div>
        <div className="text-[10px] text-text-secondary uppercase tracking-wider">pts</div>
      </div>
    </Link>
  )
}
