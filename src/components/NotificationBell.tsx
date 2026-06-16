import { useState, useRef, useEffect } from 'react'
import { useCurrentProfile } from '../hooks/useProfile'
import { useNotifications } from '../hooks/useNotifications'
import NotificationItem from './NotificationItem'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { data: profile } = useCurrentProfile()
  const { notifications, unreadCount, markAllRead, markOneRead } = useNotifications(profile?.id ?? null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleOpen = () => {
    setOpen(!open)
    if (!open && unreadCount > 0) {
      markAllRead()
    }
  }

  if (!profile) return null

  return (
    <div ref={ref} className="relative">
      <button
        onClick={handleOpen}
        className="relative text-text-secondary hover:text-primary transition-colors p-1"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-bg text-[8px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-80 border border-border bg-surface z-50 max-h-96 overflow-y-auto max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[60vh]">
          <div className="p-3 border-b border-border flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">Notifications</span>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-[10px] text-text-secondary hover:text-primary">
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-text-secondary">No notifications yet</div>
          ) : (
            notifications.map((n) => (
              <NotificationItem key={n.id} notification={n} onRead={() => markOneRead(n.id)} />
            ))
          )}
        </div>
      )}
    </div>
  )
}
