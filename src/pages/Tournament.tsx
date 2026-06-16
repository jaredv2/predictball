import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useTournamentPage } from '../hooks/useTournament'
import { useStandings } from '../hooks/useStandings'
import { WC_2026_GROUPS, getGroupByTeam } from '../lib/wcGroups'
import { getFlagUrl } from '../lib/countryFlags'
import { getFlag } from '../lib/flags'
import MatchCard from '../components/MatchCard'
import PredictionCard from '../components/PredictionCard'
import ReputationBadge from '../components/ReputationBadge'
import PredictionCardSkeleton from '../components/PredictionCardSkeleton'

type Tab = 'matches' | 'finished' | 'predictions' | 'leaderboard' | 'standings'

function formatRound(round: string): string {
  return round.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
}

function NextMatchCountdown({ matches }: { matches: any[] }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(interval)
  }, [])

  const upcoming = matches
    .filter((m) => m.status === 'UPCOMING')
    .sort((a, b) => new Date(a.kickoff_at).getTime() - new Date(b.kickoff_at).getTime())

  const live = matches.find((m) => m.status === 'LIVE')

  if (live) {
    return (
      <div className="mb-2 mt-1 text-[10px] font-bold text-primary flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 bg-primary rounded-none animate-pulse inline-block" />
        LIVE NOW — {live.home_team} vs {live.away_team}
      </div>
    )
  }

  if (upcoming.length === 0) return null

  const next = upcoming[0]
  const diff = new Date(next.kickoff_at).getTime() - now
  const hours = Math.floor(diff / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)

  if (diff <= 0) return null

  return (
    <div className="mb-4 text-xs">
      <span className="text-primary font-bold">Next match:</span>{' '}
      <span className="text-text-secondary">{next.home_team} vs {next.away_team} &middot; in {hours}h {mins}m</span>
    </div>
  )
}

export default function Tournament() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data, isLoading } = useTournamentPage(id!)
  const { data: standings, isLoading: standingsLoading, isError: standingsError } = useStandings(id!)
  const [tab, setTab] = useState<Tab>('matches')
  const [sort, setSort] = useState('latest')
  const [prefs, setPrefs] = useState<string[]>([])
  const [showWinnerModal, setShowWinnerModal] = useState(false)
  const [selectedWinner, setSelectedWinner] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [existingWinner, setExistingWinner] = useState<string | null>(null)

  const allTeams = WC_2026_GROUPS.flatMap((g) => g.teams).filter((t) => t !== 'USA')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setUserId(user.id)
      const { data: profile } = await supabase
        .from('profiles')
        .select('preferences')
        .eq('id', user.id)
        .single()
      if (profile?.preferences?.wc_groups) {
        setPrefs(profile.preferences.wc_groups)
      }
      const { data: existing } = await supabase
        .from('predictions')
        .select('predicted_value')
        .eq('user_id', user.id)
        .eq('market', 'TOURNAMENT_WINNER')
        .maybeSingle()
      if (existing) {
        setExistingWinner(existing.predicted_value)
        setSelectedWinner(existing.predicted_value)
      }
    })
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab])

  const submitWinner = async () => {
    if (!selectedWinner || !userId || !data?.matches?.length) return
    const firstMatch = data.matches[0]
    const { error } = await supabase.from('predictions').insert({
      user_id: userId,
      match_id: firstMatch.id,
      market: 'TOURNAMENT_WINNER',
      predicted_value: selectedWinner,
      reasoning: '',
      tags: [],
    })
    if (!error) {
      setExistingWinner(selectedWinner)
      setShowWinnerModal(false)
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="h-8 w-48 bg-surface border border-border animate-pulse mb-6" />
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <PredictionCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-text-secondary text-sm">Tournament not found</div>
  }

  const activeMatches = data.matches.filter((m) => m.status !== 'FINISHED')
  const finishedMatches = data.matches.filter((m) => m.status === 'FINISHED')

  const { predictions, stats } = data
  const tabs: { key: Tab; label: string }[] = [
    { key: 'matches', label: `Matches (${activeMatches.length})` },
    { key: 'finished', label: `Finished (${finishedMatches.length})` },
    { key: 'predictions', label: `Predictions (${predictions.length})` },
    { key: 'standings', label: 'Standings' },
    { key: 'leaderboard', label: 'Leaderboard' },
  ]

  const sortedPredictions = [...predictions].sort((a, b) => {
    if (sort === 'upvoted') return b.upvotes - a.upvotes
    if (sort === 'discussed') return b.downvotes - a.downvotes
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const activeGrouped = activeMatches.reduce((acc, match) => {
    const round = match.round ?? 'Group Stage'
    if (!acc[round]) acc[round] = []
    acc[round].push(match)
    return acc
  }, {} as Record<string, any[]>)

  const roundMatch = activeGrouped
  const groupKeys = Object.keys(roundMatch).filter((r) => r.startsWith('Group') || r === 'GROUP_STAGE')
  const nonGroupKeys = Object.keys(roundMatch).filter((r) => !r.startsWith('Group') && r !== 'GROUP_STAGE')

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs text-text-secondary hover:text-primary mb-4"
      >
        ← Back
      </button>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{'\uD83C\uDFC6'}</span>
          <h1 className="text-xl font-extrabold uppercase">FIFA World Cup 2026</h1>
        </div>
        <p className="text-xs text-text-secondary">USA &middot; Canada &middot; Mexico</p>
        <p className="text-[10px] text-text-secondary mt-0.5">June 11 &ndash; July 19, 2026</p>
        <NextMatchCountdown matches={activeMatches} />
        {userId && (
          <button
            onClick={() => setShowWinnerModal(true)}
            className="mt-3 flex items-center gap-2 px-4 py-2.5 border border-primary text-primary text-xs font-bold uppercase tracking-wider hover:bg-primary/10 transition-colors min-h-[44px]"
          >
            <span className="text-base">{'\uD83C\uDFC6'}</span>
            {existingWinner ? `Your pick: ${existingWinner}` : 'Predict tournament winner'}
          </button>
        )}
      </div>

      {showWinnerModal && (
        <div className="fixed inset-0 z-50 bg-bg/80 flex items-center justify-center p-4" onClick={() => setShowWinnerModal(false)}>
          <div className="border border-border bg-surface p-5 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold text-text-primary mb-1">Tournament Winner</h3>
            <p className="text-[10px] text-text-secondary mb-4">Pick who lifts the trophy</p>
            <select
              value={selectedWinner}
              onChange={(e) => setSelectedWinner(e.target.value)}
              className="w-full bg-bg border border-border text-text-primary text-sm p-3 outline-none focus:border-primary mb-4 appearance-none cursor-pointer"
            >
              <option value="">Select a team...</option>
              {allTeams.map((team) => {
                const flagEmoji = getFlag(team)
                return (
                  <option key={team} value={team}>
                    {flagEmoji ? `${flagEmoji} ` : ''}{team}
                  </option>
                )
              })}
            </select>
            {selectedWinner && (
              <div className="flex items-center gap-2 mb-4 p-3 border border-border bg-bg">
                {(() => {
                  const flagUrl = getFlagUrl(selectedWinner)
                  const flagEmoji = getFlag(selectedWinner)
                  return (
                    <>
                      {flagUrl ? (
                        <img src={flagUrl} alt="" className="w-6 h-4 object-cover" />
                      ) : flagEmoji ? (
                        <span>{flagEmoji}</span>
                      ) : null}
                      <span className="text-sm font-bold">{selectedWinner}</span>
                    </>
                  )
                })()}
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => setShowWinnerModal(false)}
                className="flex-1 py-2.5 text-xs font-bold uppercase tracking-wider border border-border text-text-secondary hover:border-primary transition-colors min-h-[44px] flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                onClick={submitWinner}
                disabled={!selectedWinner}
                className="flex-1 py-2.5 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 transition-colors min-h-[44px] flex items-center justify-center"
              >
                {existingWinner ? 'Update' : 'Lock it in'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-1 mb-6 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 px-3 py-2 text-xs font-bold uppercase tracking-wider border transition-colors min-h-[40px] flex items-center ${
              tab === t.key
                ? 'border-primary text-primary bg-surface'
                : 'border-border text-text-secondary hover:border-primary hover:text-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'matches' && (
        <div>
          {prefs.length > 0 && (
            <div className="mb-2">
              <div className="text-[10px] font-bold text-primary uppercase tracking-wider mb-2">Your Groups</div>
              {groupKeys.filter((r) => {
                const letter = r.replace('Group ', '')
                return prefs.includes(letter)
              }).map((round) => (
                <div key={round} className="mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">{formatRound(round)}</h3>
                  <div className="flex flex-col gap-2">
                    {roundMatch[round].map((match) => (
                      <MatchCard key={match.id} match={match} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {groupKeys.filter((r) => {
            const letter = r.replace('Group ', '')
            return prefs.length === 0 || !prefs.includes(letter)
          }).map((round) => (
            <div key={round} className="mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">{formatRound(round)}</h3>
              <div className="flex flex-col gap-2">
                {roundMatch[round].map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            </div>
          ))}

          {nonGroupKeys.map((round) => (
            <div key={round} className="mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">{formatRound(round)}</h3>
              <div className="flex flex-col gap-2">
                {roundMatch[round].map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'finished' && (
        <div>
          {(() => {
            const fg = finishedMatches.reduce((acc, match) => {
              const round = match.round ?? 'Group Stage'
              if (!acc[round]) acc[round] = []
              acc[round].push(match)
              return acc
            }, {} as Record<string, any[]>)
            const fgKeys = Object.keys(fg)
            return fgKeys.map((round) => (
              <div key={round} className="mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">{formatRound(round)}</h3>
                <div className="flex flex-col gap-2">
                  {fg[round].map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              </div>
            ))
          })()}
        </div>
      )}

      {tab === 'predictions' && (
        <div>
          <div className="flex gap-1.5 mb-4 flex-wrap">
            {['latest', 'upvoted', 'discussed'].map((s) => (
              <button
                key={s}
                onClick={() => setSort(s)}
                className={`shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-colors min-h-[36px] flex items-center ${
                  sort === s
                    ? 'border-primary text-primary'
                    : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                }`}
              >
                {s === 'latest' ? 'Latest' : s === 'upvoted' ? 'Most Upvoted' : 'Most Discussed'}
              </button>
            ))}
          </div>

          {sortedPredictions.length === 0 ? (
            <div className="text-center text-text-secondary text-sm py-8 border border-border bg-surface">
              No predictions yet.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {sortedPredictions.map((p) => (
                <PredictionCard key={p.id} prediction={p as any} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'standings' && (
        <div className="space-y-6">
          {standingsLoading ? (
            <div className="flex flex-col gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-surface border border-border animate-pulse" />
              ))}
            </div>
          ) : standingsError ? (
            <div className="text-center text-sm py-8 border border-border bg-surface">
              <div className="text-[#FF4444] font-bold mb-2">Failed to load standings</div>
              <div className="text-text-secondary text-xs">Standings available once matches are played</div>
            </div>
          ) : !standings?.length ? (
            <div className="text-center text-text-secondary text-sm py-8 border border-border bg-surface">
              No standings yet.
            </div>
          ) : (
            WC_2026_GROUPS.map((group) => {
              const groupTeams = standings.filter((s) => getGroupByTeam(s.team_name) === group.letter)
              if (groupTeams.length === 0) return null
              return (
                <div key={group.letter}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-extrabold text-primary">Group {group.letter}</span>
                  </div>
                  <div className="border border-border bg-surface overflow-x-auto">
                    <div className="grid grid-cols-[28px_1fr_36px_36px_36px_36px_40px] sm:grid-cols-[28px_1fr_36px_36px_36px_36px_36px_40px_44px] gap-0.5 sm:gap-1 px-2 sm:px-3 py-2 text-[9px] sm:text-[10px] font-bold text-text-secondary uppercase tracking-wider border-b border-border items-center min-w-0">
                      <span>#</span>
                      <span>Team</span>
                      <span className="text-center">P</span>
                      <span className="text-center">W</span>
                      <span className="text-center">D</span>
                      <span className="text-center">L</span>
                      <span className="hidden sm:block text-center">GD</span>
                      <span className="text-center">Pts</span>
                    </div>
                    {groupTeams.map((s, idx) => {
                      const flagUrl = getFlagUrl(s.team_name)
                      const flagEmoji = getFlag(s.team_name)
                      const isGold = idx === 0
                      const isSilver = idx === 1
                      return (
                        <div key={s.team_name} className={`grid grid-cols-[28px_1fr_36px_36px_36px_36px_40px] sm:grid-cols-[28px_1fr_36px_36px_36px_36px_36px_40px_44px] gap-0.5 sm:gap-1 px-2 sm:px-3 py-2 text-[11px] sm:text-xs border-b border-border last:border-0 items-center hover:bg-bg/50 transition-colors ${isGold ? 'border-l-2 border-l-[#FFD700]' : isSilver ? 'border-l-2 border-l-[#888888]' : ''}`}>
                          <span className={`font-bold ${isGold ? 'text-[#FFD700]' : isSilver ? 'text-[#888888]' : 'text-text-secondary'}`}>{idx + 1}</span>
                          <span className="truncate font-medium flex items-center gap-1 sm:gap-1.5">
                            {flagUrl ? (
                              <img src={flagUrl} alt="" className="w-3 h-2.5 sm:w-4 sm:h-3 object-cover shrink-0" />
                            ) : flagEmoji ? (
                              <span className="text-[10px] sm:text-xs shrink-0">{flagEmoji}</span>
                            ) : null}
                            {s.team_name}
                          </span>
                          <span className="text-center text-text-secondary">{s.played}</span>
                          <span className="text-center text-text-secondary">{s.won}</span>
                          <span className="text-center text-text-secondary">{s.drawn}</span>
                          <span className="text-center text-text-secondary">{s.lost}</span>
                          <span className="hidden sm:block text-center text-text-secondary">{s.goal_diff > 0 ? '+' : ''}{s.goal_diff}</span>
                          <span className="text-center font-bold text-primary">{s.points}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {tab === 'leaderboard' && (
        <div>
          <div className="border border-border bg-surface p-4 mb-4">
            <div className="flex items-center gap-3">
              {stats.topPredictor ? (
                <>
                  <div className="w-10 h-10 bg-primary text-bg flex items-center justify-center font-bold text-xs shrink-0">
                    {stats.topPredictor.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <Link to={`/profile/${stats.topPredictor.id}`} className="text-sm font-semibold hover:text-primary truncate block">
                      @{stats.topPredictor.username}
                    </Link>
                    <div className="flex items-center gap-2 mt-0.5">
                      <ReputationBadge tier={stats.topPredictor.tier} size="sm" />
                      <span className="text-xs text-primary font-bold">+{stats.topPoints.toFixed(0)} pts</span>
                    </div>
                    <div className="text-[10px] text-text-secondary">Top predictor</div>
                  </div>
                </>
              ) : (
                <div className="text-xs text-text-secondary">No predictions yet</div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {predictions
              .reduce((acc: any[], p) => {
                const existing = acc.find((a) => a.user_id === p.user_id)
                if (existing) {
                  existing.points += p.status === 'RESOLVED' && p.is_correct ? (p.points_earned ?? 0) : 0
                  existing.predictionCount += 1
                } else {
                  acc.push({
                    user_id: p.user_id,
                    profiles: p.profiles,
                    points: p.status === 'RESOLVED' && p.is_correct ? (p.points_earned ?? 0) : 0,
                    predictionCount: 1,
                  })
                }
                return acc
              }, [])
              .sort((a: any, b: any) => b.points - a.points || b.predictionCount - a.predictionCount)
              .slice(0, 20)
              .map((entry: any, idx: number) => (
                <Link
                  key={entry.user_id}
                  to={`/profile/${entry.user_id}`}
                  className={`flex items-center gap-3 border border-border bg-surface p-3 hover:border-primary transition-colors ${
                    idx === 0 ? 'border-l-primary border-l-4' :
                    idx === 1 ? 'border-l-[#888888] border-l-4' :
                    idx === 2 ? 'border-l-[#CD7F32] border-l-4' : ''
                  }`}
                >
                  <span className="text-lg font-extrabold w-6 text-center text-text-secondary shrink-0">{idx + 1}</span>
                  <div className="w-8 h-8 bg-primary text-bg flex items-center justify-center font-bold text-xs shrink-0">
                    {entry.profiles?.username?.slice(0, 2).toUpperCase() || '??'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">@{entry.profiles?.username}</div>
                    {entry.profiles?.tier && <ReputationBadge tier={entry.profiles.tier} size="sm" />}
                  </div>
                  <div className="text-xs text-text-secondary shrink-0">{entry.predictionCount} preds</div>
                  <div className="text-lg font-bold text-primary shrink-0">+{entry.points.toFixed(0)}</div>
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
