import { useParams, useNavigate } from 'react-router-dom'
import { useMatchRealtime } from '../hooks/useMatchRealtime'
import { useFixtureDetails } from '../hooks/useFixtureDetails'
import LiveScoreBanner from '../components/LiveScoreBanner'
import CalledItWall from '../components/CalledItWall'
import LivePredictionFeed from '../components/LivePredictionFeed'
import MakePredictionForm from '../components/MakePredictionForm'
import PredictionCardSkeleton from '../components/PredictionCardSkeleton'
import { useMatch } from '../hooks/useMatch'
import { useEffect, useState } from 'react'

type DetailTab = 'timeline' | 'lineups' | 'h2h'
import { supabase } from '../lib/supabase'
import { getFlagUrl } from '../lib/countryFlags'
import { getFlag } from '../lib/flags'

function isRound1(round?: string): boolean {
  if (!round) return false
  const r = round.toLowerCase()
  return r === 'round_1' || r === 'round 1' || r === 'regular season' || r === 'group stage' || r === 'groupstage' || r.startsWith('group ') || r === 'matchday 1'
}

export default function MatchPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { match: liveMatch, predictions: livePredictions, scoreFlash } = useMatchRealtime(id!)
  const { data: initialMatch } = useMatch(id!)
  const { data: fixtureDetails, isLoading: detailsLoading } = useFixtureDetails(id!)
  const [userId, setUserId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<DetailTab>('timeline')
  const [detailsOpen, setDetailsOpen] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
  }, [])

  const match = liveMatch || initialMatch
  const isLoading = !match

  if (isLoading) {
    return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-text-secondary text-sm">Loading...</div>
  }

  if (!match) {
    return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-text-secondary text-sm">Match not found</div>
  }

  const showDetails = match.status === 'LIVE' || (match.status === 'FINISHED' && isRound1(match.round))

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs text-text-secondary hover:text-primary mb-4"
      >
        ← Back
      </button>
      <LiveScoreBanner
        match={match}
        tournament={(match as any).tournaments}
        scoreFlash={scoreFlash}
      />

      {match.status === 'FINISHED' && (
        <div className="mt-6">
          <CalledItWall predictions={livePredictions} />
        </div>
      )}

      {match.status === 'UPCOMING' && userId && (
        <div className="mt-6">
          <MakePredictionForm matchId={id!} match={match} />
        </div>
      )}

      {match.status === 'LIVE' && (
        <div className="mt-6 border border-border bg-surface p-4">
          <p className="text-xs text-text-secondary text-center">
            Predictions locked — match is live
          </p>
        </div>
      )}

      {showDetails && (
        <div className="mt-6 border border-border bg-surface">
          <button
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-primary transition-colors"
          >
            <span>Match Details</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className={`transition-transform ${detailsOpen ? 'rotate-180' : ''}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {detailsOpen && (
            <div className="px-4 pb-4">
          {detailsLoading ? (
            <PredictionCardSkeleton />
          ) : fixtureDetails ? (
            <div>
              {(fixtureDetails.venue || fixtureDetails.referee) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-text-secondary mb-3 pb-3 border-b border-border/50">
                  {fixtureDetails.venue && (
                    <span>📍 {fixtureDetails.venue}{fixtureDetails.venueCity ? `, ${fixtureDetails.venueCity}` : ''}</span>
                  )}
                  {fixtureDetails.referee && <span>🧑‍⚖️ {fixtureDetails.referee}</span>}
                  {fixtureDetails.attendance && <span>👥 {fixtureDetails.attendance}</span>}
                </div>
              )}

              <div className="flex gap-1 mb-3 border-b border-border/50 overflow-x-auto scrollbar-none">
                {([
                  { key: 'timeline' as const, label: 'Timeline', show: fixtureDetails.events.length > 0 },
                  { key: 'lineups' as const, label: 'Lineups', show: fixtureDetails.lineups.length > 0 },
                  { key: 'h2h' as const, label: 'H2H', show: fixtureDetails.h2h.length > 0 },
                ]).filter(t => t.show).map(t => (
                  <button
                    key={t.key}
                    onClick={() => setDetailTab(t.key)}
                    className={`shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors min-h-[40px] ${
                      detailTab === t.key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {detailTab === 'timeline' && fixtureDetails.events.length > 0 && (
                <div className="max-h-[320px] overflow-y-auto scrollbar-none">
                  <div className="flex flex-col gap-0">
                    {fixtureDetails.events.map((e, i) => {
                      const isGoal = e.type?.toLowerCase().includes('goal')
                      const isYellow = e.type?.toLowerCase().includes('yellow')
                      const isRed = e.type?.toLowerCase().includes('red')
                      const isSub = e.type?.toLowerCase().includes('substitution')
                      return (
                        <div key={i} className={i < fixtureDetails.events.length - 1 ? 'border-b border-border/50' : ''}>
                        <div className="flex items-center gap-3 py-1.5">
                          <span className="text-[10px] font-mono font-bold text-text-secondary w-8 text-right shrink-0">
                            {(e as any).timeDisplay || e.minute}'
                          </span>
                          <span className="shrink-0 w-4 text-center">
                            {isGoal && <span className="text-primary text-sm">⚽</span>}
                            {isYellow && <span className="text-[#FFD700] text-sm">🟨</span>}
                            {isRed && !isYellow && <span className="text-[#FF4444] text-sm">🟥</span>}
                            {isSub && <span className="text-text-secondary text-sm">🔄</span>}
                          </span>
                          <div className="flex-1 min-w-0">
                            <span className="text-xs font-semibold text-text-primary">{e.player}</span>
                            {e.team && <span className="text-[10px] text-text-secondary ml-1.5">({e.team})</span>}
                          </div>
                          {e.detail && (
                            <span className={`text-[10px] shrink-0 ${isGoal ? 'text-primary font-bold' : isRed ? 'text-[#FF4444]' : isYellow ? 'text-[#FFD700]' : 'text-text-secondary'}`}>
                              {e.detail}
                            </span>
                          )}
                        </div>
                        {(e as any).commentary && (
                          <div className="px-8 sm:px-11 pb-1.5">
                            <p className="text-[10px] text-text-secondary/70 leading-relaxed line-clamp-2">{(e as any).commentary}</p>
                          </div>
                        )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {detailTab === 'lineups' && fixtureDetails.lineups.length > 0 && (
                <div className="max-h-[320px] overflow-y-auto scrollbar-none">
                  <div className="flex flex-col gap-3">
                    {fixtureDetails.lineups.map((lineup, i) => (
                      <div key={i} className="border border-border/50 p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-text-primary">{lineup.team}</span>
                          {lineup.formation && (
                            <span className="text-[10px] font-mono text-primary bg-primary/10 px-1.5 py-0.5">{lineup.formation}</span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                          <div>
                            <div className="text-[9px] font-bold text-text-secondary uppercase tracking-wider mb-1">Starting XI</div>
                            {lineup.startingXI.filter(Boolean).map((p, j) => (
                              <div key={j} className="text-[11px] text-text-primary py-0.5">{p}</div>
                            ))}
                          </div>
                          <div>
                            <div className="text-[9px] font-bold text-text-secondary uppercase tracking-wider mb-1">Substitutes</div>
                            {lineup.subs.filter(Boolean).map((p, j) => (
                              <div key={j} className="text-[11px] text-text-secondary py-0.5">{p}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detailTab === 'h2h' && fixtureDetails.h2h.length > 0 && (
                <div className="max-h-[320px] overflow-y-auto scrollbar-none">
                  <div className="flex flex-col gap-1">
                    {fixtureDetails.h2h.map((h, i) => {
                      const homeFlagUrl = getFlagUrl(h.home_team || '')
                      const awayFlagUrl = getFlagUrl(h.away_team || '')
                      const homeFlagEmoji = getFlag(h.home_team || '')
                      const awayFlagEmoji = getFlag(h.away_team || '')
                      return (
                        <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-border/50 last:border-0">
                          <div className="text-text-secondary text-[10px] w-16 shrink-0">
                            {h.date ? new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                          </div>
                          <div className="flex items-center gap-2 flex-1 justify-center">
                            <div className="flex items-center gap-1 flex-1 justify-end min-w-0">
                              {homeFlagUrl ? (
                                <img src={homeFlagUrl} alt="" className="w-3.5 h-2.5 object-cover shrink-0" />
                              ) : homeFlagEmoji ? (
                                <span className="text-xs shrink-0">{homeFlagEmoji}</span>
                              ) : null}
                              <span className="truncate text-[11px]">{h.home_team}</span>
                            </div>
                            <span className="font-bold text-primary text-xs px-2 shrink-0">{h.home_score}-{h.away_score}</span>
                            <div className="flex items-center gap-1 flex-1 min-w-0">
                              <span className="truncate text-[11px] text-right">{h.away_team}</span>
                              {awayFlagUrl ? (
                                <img src={awayFlagUrl} alt="" className="w-3.5 h-2.5 object-cover shrink-0" />
                              ) : awayFlagEmoji ? (
                                <span className="text-xs shrink-0">{awayFlagEmoji}</span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-text-secondary">No details available</div>
          )}
          </div>
          )}
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-xs font-bold uppercase tracking-wider mb-4">
          Predictions ({livePredictions.length})
        </h2>

        <LivePredictionFeed predictions={livePredictions} />
      </div>
    </div>
  )
}
