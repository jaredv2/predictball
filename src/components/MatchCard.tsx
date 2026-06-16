import { Link } from 'react-router-dom'
import type { Match, Tournament } from '../types'
import { getFlagUrl } from '../lib/countryFlags'
import { getFlag } from '../lib/flags'

function TeamDisplay({ teamName, justify = 'start' }: { teamName: string; justify?: 'start' | 'end' }) {
  const flagUrl = getFlagUrl(teamName)
  const flagEmoji = getFlag(teamName)

  return (
    <div className={`flex items-center gap-1.5 sm:gap-2 min-w-0 ${justify === 'end' ? 'justify-end' : ''}`}>
      {flagUrl ? (
        <img
          src={flagUrl}
          alt=""
          className="w-5 h-4 sm:w-7 sm:h-5 object-cover shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
      ) : flagEmoji ? (
        <span className="text-xs sm:text-sm shrink-0">{flagEmoji}</span>
      ) : null}
      <span className="text-sm sm:text-base font-semibold truncate">{teamName}</span>
    </div>
  )
}

export default function MatchCard({ match }: { match: Match & { tournaments?: Tournament } }) {
  const kickoff = new Date(match.kickoff_at)
  const diffMs = kickoff.getTime() - Date.now()
  const diffMin = Math.max(0, Math.floor(diffMs / 60000))
  const hours = Math.floor(diffMin / 60)
  const mins = diffMin % 60
  const isSoon = match.status === 'UPCOMING' && diffMs > 0 && diffMs < 3 * 60 * 60 * 1000

  return (
    <Link
      to={`/match/${match.id}`}
      className="block border border-border bg-surface p-3 sm:p-5 hover:border-primary transition-colors overflow-hidden"
    >
      {isSoon && (
        <div className="text-[10px] font-bold uppercase tracking-wider text-primary mb-2">
          Starting in {hours > 0 ? `${hours}h ` : ''}{mins}m
        </div>
      )}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex-1 min-w-0">
          <TeamDisplay teamName={match.home_team} justify="end" />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {match.status === 'FINISHED' && match.home_score !== null ? (
            <div className="flex items-center gap-1.5 sm:gap-2 text-lg sm:text-xl font-extrabold text-primary">
              <span>{match.home_score}</span>
              <span className="text-text-secondary">-</span>
              <span>{match.away_score}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              {match.status === 'LIVE' && (
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary rounded-none animate-pulse inline-block" />
                  <span className="text-[10px] sm:text-xs font-bold text-primary uppercase">Live</span>
                  {match.minute && (
                    <span className="text-[10px] sm:text-xs font-bold text-text-secondary">{match.minute}'</span>
                  )}
                </div>
              )}
              {match.status !== 'LIVE' && (
                <div className="text-center">
                  <div className="text-[10px] sm:text-xs font-bold text-text-secondary uppercase tracking-wider">VS</div>
                  <div className="text-[10px] sm:text-xs text-text-secondary mt-0.5">
                    {kickoff.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <TeamDisplay teamName={match.away_team} />
        </div>
      </div>
    </Link>
  )
}
