import { Link } from 'react-router-dom'
import ReputationBadge from './ReputationBadge'
import { getFlag } from '../lib/flags'

export default function SearchResults({
  results,
  query,
  onClose,
}: {
  results: { users: any[]; matches: any[]; predictions: any[] }
  query: string
  onClose: () => void
}) {
  const highlight = (text: string) => {
    if (!query) return text
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="text-primary">{part}</span>
      ) : (
        part
      )
    )
  }

  return (
    <div className="absolute top-full left-0 right-0 mt-1 border border-border bg-surface shadow-none z-50 max-h-96 overflow-y-auto">
      {results.users.length > 0 && (
        <div className="p-2">
          <div className="text-[10px] font-bold text-text-secondary uppercase tracking-wider px-2 py-1">Users</div>
          {results.users.map((u: any) => (
            <Link
              key={u.id}
              to={`/profile/${u.id}`}
              onClick={onClose}
              className="flex items-center gap-2 px-2 py-1.5 hover:bg-bg transition-colors"
            >
              <div className="w-6 h-6 bg-primary text-bg flex items-center justify-center font-bold text-[9px]">
                {u.username?.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-xs font-medium">{highlight(u.username)}</span>
              {u.tier && <ReputationBadge tier={u.tier} size="sm" />}
              <span className="text-[10px] text-text-secondary ml-auto">{u.reputation_score?.toFixed(0)} pts</span>
            </Link>
          ))}
        </div>
      )}

      {results.matches.length > 0 && (
        <div className="p-2 border-t border-border">
          <div className="text-[10px] font-bold text-text-secondary uppercase tracking-wider px-2 py-1">Matches</div>
          {results.matches.map((m: any) => {
            const homeFlag = getFlag(m.home_team)
            const awayFlag = getFlag(m.away_team)
            return (
              <Link
                key={m.id}
                to={`/match/${m.id}`}
                onClick={onClose}
                className="flex items-center gap-2 px-2 py-1.5 hover:bg-bg transition-colors"
              >
                <span className="text-xs font-medium">
                  {homeFlag && <span>{homeFlag} </span>}{highlight(m.home_team)} vs {awayFlag && <span>{awayFlag} </span>}{highlight(m.away_team)}
                </span>
                <span className="text-[10px] text-text-secondary ml-auto">
                  {m.tournaments?.name} · {m.status === 'LIVE' ? 'Live' : new Date(m.kickoff_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </Link>
            )
          })}
        </div>
      )}

      {results.predictions.length > 0 && (
        <div className="p-2 border-t border-border">
          <div className="text-[10px] font-bold text-text-secondary uppercase tracking-wider px-2 py-1">Predictions</div>
          {results.predictions.map((p: any) => (
            <Link
              key={p.id}
              to={`/match/${p.match_id}#prediction-${p.id}`}
              onClick={onClose}
              className="block px-2 py-1.5 hover:bg-bg transition-colors"
            >
              <p className="text-xs text-text-primary truncate">{highlight(p.reasoning?.slice(0, 80))}</p>
              <span className="text-[10px] text-text-secondary">
                @{p.profiles?.username} · {p.market}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
