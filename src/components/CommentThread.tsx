import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import CommentInput from './CommentInput'
import ReputationBadge from './ReputationBadge'
import ConfirmModal from './ConfirmModal'
import { useAvatarUrl } from '../hooks/useAvatarUrl'
import type { Comment } from '../types'

function CommentAvatar({ username, avatarUrl }: { username: string; avatarUrl?: string | null }) {
  const resolved = useAvatarUrl(avatarUrl)
  if (resolved) {
    return (
      <img
        src={resolved}
        alt={username}
        className="w-7 h-7 rounded-full object-cover shrink-0"
        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
      />
    )
  }
  return (
    <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[9px] shrink-0">
      {username?.slice(0, 2).toUpperCase() || '??'}
    </div>
  )
}

function CommentItem({
  comment,
  onReply,
  onDelete,
  depth = 0,
}: {
  comment: Comment
  onReply: (content: string, parentId: string) => void
  onDelete: (id: string) => void
  depth?: number
}) {
  const [showReply, setShowReply] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null))
  }, [])

  const timeAgo = getTimeAgo(comment.created_at)
  const isOwn = currentUserId === comment.user_id

  return (
    <div className={`${depth > 0 ? 'ml-4 sm:ml-6 pl-3 border-l-2 border-border/50' : ''}`}>
      <div className="py-3">
        <div className="flex items-center gap-2 mb-1.5">
          <CommentAvatar username={comment.profiles?.username || ''} avatarUrl={comment.profiles?.avatar_url} />
          <span className="text-xs font-semibold text-text-primary truncate">@{comment.profiles?.username}</span>
          {comment.profiles?.tier && <ReputationBadge tier={comment.profiles.tier} size="sm" />}
          <span className="text-[10px] text-text-secondary/60 shrink-0">{timeAgo}</span>
        </div>
        <p className="text-xs text-text-primary leading-relaxed pl-9">{comment.content}</p>
        <div className="flex items-center gap-1 mt-1.5 pl-9">
          <button
            onClick={() => setShowReply(!showReply)}
            className="text-[10px] font-medium text-text-secondary hover:text-primary transition-colors px-2 py-1.5 min-h-[32px] flex items-center"
          >
            Reply
          </button>
          {isOwn && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="text-[10px] font-medium text-text-secondary hover:text-[#FF4444] transition-colors px-2 py-1.5 min-h-[32px] flex items-center"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {showReply && (
        <div className="mb-3 pl-9">
          <CommentInput
            placeholder="Write a reply..."
            onSubmit={(content) => {
              onReply(content, comment.id)
              setShowReply(false)
            }}
          />
        </div>
      )}

      {depth < 3 && comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          onReply={onReply}
          onDelete={onDelete}
          depth={depth + 1}
        />
      ))}

      <ConfirmModal
        open={showDeleteConfirm}
        title="Delete comment"
        message="This can't be undone."
        confirmLabel="Delete"
        onConfirm={() => {
          setShowDeleteConfirm(false)
          onDelete(comment.id)
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  )
}

export default function CommentThread({
  comments,
  onAddComment,
  onDeleteComment,
}: {
  comments: Comment[]
  onAddComment: (content: string, parentId?: string) => void
  onDeleteComment: (id: string) => void
}) {
  const handleReply = (content: string, parentId: string) => {
    onAddComment(content, parentId)
  }

  return (
    <div className="border-t border-border pt-4 mt-4 px-3 sm:px-4 pb-2">
      <div className="mb-4">
        <CommentInput onSubmit={(content) => onAddComment(content)} />
      </div>

      {comments.length === 0 ? (
        <p className="text-[11px] text-text-secondary/50 py-2">No comments yet.</p>
      ) : (
        <div className="flex flex-col divide-y divide-border/30">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={handleReply}
              onDelete={onDeleteComment}
            />
          ))}
        </div>
      )}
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
