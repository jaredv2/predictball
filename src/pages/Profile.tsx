import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useProfile, useProfilePredictions, useProfileBadges } from '../hooks/useProfile'
import { useProfileStats } from '../hooks/useProfileStats'
import { useCurrentProfile } from '../hooks/useProfile'
import InitialsAvatar from '../components/InitialsAvatar'
import ReputationBadge from '../components/ReputationBadge'
import StatPanel from '../components/StatPanel'
import BadgeRow from '../components/BadgeRow'
import PredictionCard from '../components/PredictionCard'

export default function Profile() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: profile, isLoading: profileLoading } = useProfile(id!)
  const { data: predictions, isLoading: predsLoading } = useProfilePredictions(id!)
  const { data: badges } = useProfileBadges(id!)
  const { data: stats } = useProfileStats(id!)
  const { data: currentProfile } = useCurrentProfile()
  const [filter, setFilter] = useState<string>('ALL')

  const isOwn = currentProfile?.id === id

  const filteredPredictions = predictions?.filter((p) => {
    if (filter === 'ALL') return true
    if (filter === 'CORRECT') return p.status === 'RESOLVED' && p.is_correct
    if (filter === 'WRONG') return p.status === 'RESOLVED' && !p.is_correct
    if (filter === 'PENDING') return p.status === 'PENDING'
    if (filter === 'LOCKED') return p.status === 'LOCKED'
    return p.status === filter
  })

  if (profileLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="border border-border bg-surface p-6 mb-6 animate-pulse">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 bg-border" />
            <div className="space-y-2 flex-1">
              <div className="h-5 w-32 bg-border" />
              <div className="h-4 w-48 bg-border" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-border" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-text-secondary text-sm">Profile not found</div>
  }

  const joinedDate = new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const totalPredictions = predictions?.length || 0
  const accuracyDisplay = stats?.accuracyPct || '0.0'

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs text-text-secondary hover:text-primary mb-4"
      >
        ← Back
      </button>
      <div className="border border-border bg-surface p-4 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-4">
          <InitialsAvatar username={profile.username} avatarUrl={profile.avatar_url} tier={profile.tier} size="lg" />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold truncate">@{profile.username}</h1>
            {profile.bio && (
              <p className="text-sm text-text-secondary mt-1">{profile.bio}</p>
            )}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <ReputationBadge tier={profile.tier} size="md" />
              {isOwn && (
                <Link to="/settings" className="text-[10px] font-medium text-text-secondary hover:text-primary border border-border px-2.5 py-1.5 min-h-[32px] flex items-center">
                  Edit
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="text-xs text-text-secondary mb-4">
          Joined {joinedDate} · {totalPredictions} predictions · {accuracyDisplay}% accuracy
        </div>

        {badges && badges.length > 0 && (
          <div className="mb-4">
            <div className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-2">Badges</div>
            <BadgeRow userBadges={badges} />
          </div>
        )}

        {stats && <StatPanel stats={stats} />}
      </div>

      <div className="flex items-center gap-1 mb-4 flex-wrap">
        {[
          { key: 'ALL', label: 'All' },
          { key: 'CORRECT', label: 'Correct' },
          { key: 'WRONG', label: 'Wrong' },
          { key: 'PENDING', label: 'Pending' },
          { key: 'LOCKED', label: 'Locked' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-colors min-h-[36px] flex items-center ${
              filter === f.key
                ? 'border-primary text-primary bg-surface'
                : 'border-border text-text-secondary hover:border-primary hover:text-primary'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {predsLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-surface border border-border animate-pulse" />
          ))}
        </div>
      ) : filteredPredictions?.length === 0 ? (
        <div className="text-center text-text-secondary text-sm py-8 border border-border bg-surface">
          No predictions yet.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredPredictions?.map((prediction) => (
            <PredictionCard key={prediction.id} prediction={prediction as any} />
          ))}
        </div>
      )}
    </div>
  )
}
