import { Link } from 'react-router-dom'
import type { Notification } from '../types'

export default function NotificationItem({
  notification,
  onRead,
}: {
  notification: Notification
  onRead: () => void
}) {
  const timeAgo = getTimeAgo(notification.created_at)

  return (
    <Link
      to={notification.link || '#'}
      onClick={onRead}
      className={`block px-3 py-2.5 border-b border-border last:border-b-0 hover:bg-bg transition-colors ${
        !notification.is_read ? 'border-l-2 border-l-primary' : ''
      }`}
    >
      <div className="flex items-start gap-2">
        <span className="text-sm shrink-0 mt-0.5">{getIcon(notification.type)}</span>
        <div className="min-w-0">
          <p className="text-xs font-semibold">{notification.title}</p>
          <p className="text-[11px] text-text-secondary mt-0.5">{notification.body}</p>
          <p className="text-[10px] text-text-secondary/60 mt-1">{timeAgo}</p>
        </div>
      </div>
    </Link>
  )
}

function getIcon(type: string): string {
  switch (type) {
    case 'PREDICTION_CORRECT': return '✅'
    case 'PREDICTION_WRONG': return '❌'
    case 'UPVOTED': return '👍'
    case 'COMMENTED': return '💬'
    case 'BADGE_AWARDED': return '🎯'
    case 'TIER_UPGRADE': return '🥇'
    case 'MATCH_STARTING': return '⚽'
    case 'PREDICTION_LOCKING': return '🔒'
    default: return '🔔'
  }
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
