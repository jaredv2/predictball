import type { Match, Tournament } from '../types'
import { getFlagUrl } from '../lib/countryFlags'
import { getFlag } from '../lib/flags'

export default function LiveScoreBanner({
  match,
  tournament,
  scoreFlash,
}: {
  match: Match
  tournament?: Tournament
  scoreFlash: boolean
}) {
  const homeFlagUrl = getFlagUrl(match.home_team)
  const awayFlagUrl = getFlagUrl(match.away_team)
  const homeFlagEmoji = getFlag(match.home_team)
  const awayFlagEmoji = getFlag(match.away_team)

  const renderTeam = (name: string, url: string | null, emoji: string) => (
    <span className="text-sm sm:text-lg font-bold flex items-center gap-1.5 min-w-0">
      {url ? (
        <img src={url} alt="" className="w-5 h-3.5 sm:w-6 sm:h-4 object-cover shrink-0" />
      ) : emoji ? (
        <span className="shrink-0">{emoji}</span>
      ) : null}
      <span className="truncate">{name}</span>
    </span>
  )

  return (
    <div className="border border-border bg-surface p-4 sm:p-6">
      {tournament && (
        <div className="text-[10px] font-bold text-text-secondary uppercase tracking-wider text-center mb-3 sm:mb-4">
          {tournament.name}
        </div>
      )}

      <div className="flex items-center justify-center gap-3 sm:gap-6">
        <div className="flex-1 flex justify-end min-w-0">
          {renderTeam(match.home_team, homeFlagUrl, homeFlagEmoji)}
        </div>

        <div className="flex flex-col items-center gap-1 shrink-0">
          {match.status === 'LIVE' && (
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 bg-primary rounded-none animate-pulse-dot inline-block" />
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Live</span>
              {match.minute && (
                <span className="text-[10px] font-bold text-text-secondary">{match.minute}'</span>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className={`text-2xl sm:text-3xl font-extrabold ${scoreFlash ? 'animate-score-flash' : ''}`}
            >
              {match.home_score ?? '-'}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-text-secondary">:</span>
            <span
              className={`text-2xl sm:text-3xl font-extrabold ${scoreFlash ? 'animate-score-flash' : ''}`}
            >
              {match.away_score ?? '-'}
            </span>
          </div>

          {match.status === 'UPCOMING' && (() => {
            const diffMs = new Date(match.kickoff_at).getTime() - Date.now()
            const diffMin = Math.max(0, Math.floor(diffMs / 60000))
            const h = Math.floor(diffMin / 60)
            const m = diffMin % 60
            const isSoon = diffMs > 0 && diffMs < 3 * 60 * 60 * 1000
            return (
              <div className="text-center mt-1">
                {isSoon && (
                  <div className="text-[10px] font-bold text-primary uppercase tracking-wider mb-0.5">
                    Starting in {h > 0 ? `${h}h ` : ''}{m}m
                  </div>
                )}
                <div className="text-[10px] text-text-secondary font-medium">
                  {new Date(match.kickoff_at).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </div>
              </div>
            )
          })()}
        </div>

        <div className="flex-1 flex justify-start min-w-0">
          {renderTeam(match.away_team, awayFlagUrl, awayFlagEmoji)}
        </div>
      </div>
    </div>
  )
}
