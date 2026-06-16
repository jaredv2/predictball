import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useQueryClient } from '@tanstack/react-query'
import ReputationBadge from './ReputationBadge'
import InitialsAvatar from './InitialsAvatar'
import VoteButtons from './VoteButtons'
import CommentThread from './CommentThread'
import ShareButton from './ShareButton'
import ConfirmModal from './ConfirmModal'
import { useComments } from '../hooks/useComments'
import type { Prediction } from '../types'
import { getFlagUrl, getDominantColors } from '../lib/countryFlags'
import { getFlag } from '../lib/flags'

const MARKET_LABELS: Record<string, string> = {
  WINNER: 'Match Winner',
  SCORELINE: 'Exact Scoreline',
  FIRST_SCORER: 'First Goalscorer',
  TOURNAMENT_WINNER: 'Tournament Winner',
}

const VALUE_LABELS: Record<string, (home: string, away: string) => string> = {
  home_win: (home) => home,
  away_win: (_, away) => away,
  draw: () => 'Draw',
}

function formatRound(round: string): string {
  return round.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
}

const formatValue = (prediction: Prediction & { matches?: any }) => {
  const { market, predicted_value, matches } = prediction
  const home = matches?.home_team || ''
  const away = matches?.away_team || ''
  if (market === 'WINNER' && VALUE_LABELS[predicted_value]) {
    return VALUE_LABELS[predicted_value](home, away)
  }
  if (market === 'TOURNAMENT_WINNER') {
    return predicted_value
  }
  if (market === 'SCORELINE') {
    const [h, a] = predicted_value.split('-')
    const homeScore = h || '0'
    const awayScore = a || '0'
    return `${homeScore} - ${awayScore}`
  }
  return predicted_value
}

export default function PredictionCard({ prediction }: { prediction: Prediction & { profiles?: any; matches?: any } }) {
  const [showComments, setShowComments] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loadedAvatar, setLoadedAvatar] = useState<string | null | undefined>(prediction.profiles?.avatar_url)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [expandedTag, setExpandedTag] = useState<string | null>(null)
  const { comments, addComment, deleteComment } = useComments(prediction.id)
  const queryClient = useQueryClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null))
  }, [])

  useEffect(() => {
    if (!prediction.profiles?.avatar_url && prediction.user_id) {
      supabase.from('profiles').select('avatar_url').eq('id', prediction.user_id).single().then(({ data }) => {
        if (data?.avatar_url) setLoadedAvatar(data.avatar_url)
      })
    }
  }, [prediction.user_id, prediction.profiles?.avatar_url])

  const timeAgo = getTimeAgo(prediction.created_at)
  const homeFlagUrl = prediction.matches ? getFlagUrl(prediction.matches.home_team) : null
  const awayFlagUrl = prediction.matches ? getFlagUrl(prediction.matches.away_team) : null
  const homeFlagEmoji = prediction.matches ? getFlag(prediction.matches.home_team) : ''
  const awayFlagEmoji = prediction.matches ? getFlag(prediction.matches.away_team) : ''
  const homeColors = prediction.matches ? getDominantColors(prediction.matches.home_team) : { primary: '#222222', secondary: '#333333' }
  const isOwn = currentUserId === prediction.user_id
  const canDelete = isOwn && prediction.status === 'PENDING'

  const deletePrediction = async () => {
    setShowDeleteConfirm(false)
    setDeleting(true)
    const { error } = await supabase
      .from('predictions')
      .delete()
      .eq('id', prediction.id)
    if (error) {
      setDeleting(false)
      return
    }
    queryClient.invalidateQueries({ queryKey: ['predictions'] })
    queryClient.invalidateQueries({ queryKey: ['feed'] })
    queryClient.invalidateQueries({ queryKey: ['profileStats'] })
    setDeleting(false)
  }

  const showFlag = (flagUrl: string | null, flagEmoji: string) => {
    if (flagUrl) {
      return (
        <img
          src={flagUrl}
          alt=""
          className="w-7 h-5 object-cover inline-block align-middle"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
      )
    }
    return flagEmoji ? <span className="mr-1">{flagEmoji}</span> : null
  }

  return (
    <div
      id={`prediction-${prediction.id}`}
      className={`border border-border bg-surface overflow-hidden ${prediction.status === 'VOID' ? 'opacity-40' : ''}`}
      style={{ borderLeft: `4px solid ${homeColors.primary}` }}
    >
      <div className="p-3 sm:p-4">
        {/* Line 1: Avatar + Username + Badge + Tournament label */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={`/profile/${prediction.user_id}`} className="shrink-0">
              <InitialsAvatar
                username={prediction.profiles?.username || '?'}
                avatarUrl={loadedAvatar}
                tier={prediction.profiles?.tier}
                size="sm"
              />
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <Link to={`/profile/${prediction.user_id}`} className="text-sm font-semibold hover:text-primary truncate">
                @{prediction.profiles?.username || 'Unknown'}
              </Link>
              {prediction.profiles?.tier && (
                <ReputationBadge tier={prediction.profiles.tier} size="sm" />
              )}
              <span className="text-xs text-text-secondary shrink-0">{timeAgo}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {prediction.matches && prediction.market !== 'TOURNAMENT_WINNER' && (
              <Link to={`/match/${prediction.match_id}`} className="text-[11px] text-text-secondary hover:text-primary uppercase tracking-wider truncate hidden sm:block">
                {prediction.matches.tournaments?.name}
                {prediction.matches.round && <> · {formatRound(prediction.matches.round)}</>}
              </Link>
            )}
            {prediction.market === 'TOURNAMENT_WINNER' && prediction.matches?.tournaments && (
              <Link to={`/tournament/${prediction.matches.tournaments.id}`} className="text-[11px] text-text-secondary hover:text-primary uppercase tracking-wider truncate hidden sm:block">
                {prediction.matches.tournaments.name}
              </Link>
            )}
            {prediction.status === 'LOCKED' && (
              <span className="text-xs font-bold uppercase tracking-wider border border-border text-text-secondary px-2 py-0.5">LOCKED</span>
            )}
            {prediction.status === 'VOID' && (
              <span className="text-xs font-bold uppercase tracking-wider border border-[#FF4444] text-[#FF4444] px-2 py-0.5">VOID</span>
            )}
            {prediction.status === 'RESOLVED' && (
              <span className={`text-xs font-bold uppercase tracking-wider border px-2 py-0.5 ${
                prediction.is_correct ? 'text-primary border-primary' : 'text-[#FF4444] border-[#FF4444]'
              }`}>
                {prediction.is_correct ? 'CORRECT' : 'WRONG'}
              </span>
            )}
          </div>
        </div>

        {/* Mobile tournament label (below username on small screens) */}
        {prediction.matches && prediction.market !== 'TOURNAMENT_WINNER' && (
          <Link to={`/match/${prediction.match_id}`} className="text-[11px] text-text-secondary hover:text-primary uppercase tracking-wider truncate block mb-2 sm:hidden">
            {prediction.matches.tournaments?.name}
            {prediction.matches.round && <> · {formatRound(prediction.matches.round)}</>}
          </Link>
        )}

        {/* Line 2: Country vs Country (skip for tournament winner) */}
        {prediction.matches && prediction.market !== 'TOURNAMENT_WINNER' && (
          <div className="mb-3 min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-text-primary min-w-0">
              <span className="flex items-center gap-2 min-w-0 truncate">
                {showFlag(homeFlagUrl, homeFlagEmoji)}
                {prediction.matches.home_team}
              </span>
              <span className="font-bold text-text-secondary shrink-0">vs</span>
              <span className="flex items-center gap-2 min-w-0 truncate">
                {showFlag(awayFlagUrl, awayFlagEmoji)}
                {prediction.matches.away_team}
              </span>
            </div>
          </div>
        )}

        {/* Tournament Winner: show trophy + team */}
        {prediction.market === 'TOURNAMENT_WINNER' && (
          <div className="mb-3 flex items-center gap-2">
            <span className="text-lg">{'\uD83C\uDFC6'}</span>
            {prediction.matches?.tournaments?.name && (
              <span className="text-[10px] text-text-secondary uppercase tracking-wider">{prediction.matches.tournaments.name}</span>
            )}
          </div>
        )}

        {/* Line 3: Market label + Prediction value */}
        <div className="mb-2">
          <div className="text-xs text-text-secondary font-medium uppercase tracking-wider">
            {MARKET_LABELS[prediction.market] || prediction.market}
          </div>
          <span className="text-lg font-bold text-primary block mt-0.5">
            {formatValue(prediction)}
          </span>
        </div>

        {/* Line 4: Reasoning */}
        {prediction.reasoning && (
          <p className="text-sm text-text-secondary mb-3 leading-relaxed">
            {prediction.reasoning}
          </p>
        )}

        {/* Line 5: Tags (smaller, with label) */}
        {prediction.tags && prediction.tags.length > 0 && (
          <div className="mb-3">
            <div className="text-[10px] text-text-secondary uppercase tracking-wider mb-1">Why</div>
            <div className="flex flex-wrap gap-1">
              {prediction.tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setExpandedTag(expandedTag === tag ? null : tag)}
                  className={`px-2.5 py-1 text-[11px] border transition-colors min-h-[32px] flex items-center ${
                    expandedTag === tag
                      ? 'border-primary text-primary bg-primary/10'
                      : 'border-[#333] text-[#888] hover:border-primary/50 hover:text-[#aaa]'
                  }`}
                >
                  {tag.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </button>
              ))}
            </div>
            {expandedTag && prediction.reasoning && (
              <div className="mt-2 p-2 bg-bg border border-border text-xs text-text-secondary leading-relaxed">
                {prediction.reasoning}
              </div>
            )}
          </div>
        )}

        {/* Line 6: Actions */}
        <div className="flex items-center justify-between border-t border-border pt-3 mt-2">
          <div className="flex items-center gap-2 sm:gap-4">
            <VoteButtons
              predictionId={prediction.id}
              upvotes={prediction.upvotes}
              downvotes={prediction.downvotes}
            />
            {canDelete && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting}
                className="text-xs text-[#555] hover:text-[#FF4444] transition-colors px-2 py-1.5 min-h-[36px] flex items-center"
              >
                {deleting ? '...' : 'Delete'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ShareButton prediction={prediction} />
            {prediction.points_earned !== null && prediction.points_earned !== undefined && (
              <span className="text-xs font-bold text-primary">
                +{prediction.points_earned.toFixed(1)} pts
              </span>
            )}
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary transition-colors px-2 py-1.5 min-h-[36px]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {comments.length}
            </button>
          </div>
        </div>
      </div>

      {showComments && (
        <CommentThread
          comments={comments}
          onAddComment={(content, parentId) => addComment({ content, parentId })}
          onDeleteComment={deleteComment}
        />
      )}

      <ConfirmModal
        open={showDeleteConfirm}
        title="Delete prediction"
        message="This can't be undone. Are you sure?"
        confirmLabel="Delete"
        onConfirm={deletePrediction}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  )
}

function getTimeAgo(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = now - then
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
