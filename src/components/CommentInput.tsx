import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function CommentInput({
  onSubmit,
  placeholder = 'Add a comment...',
}: {
  onSubmit: (content: string) => void
  placeholder?: string
}) {
  const [text, setText] = useState('')
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
  }, [])

  const handleSubmit = () => {
    const trimmed = text.trim()
    if (!trimmed || !userId) return
    if (trimmed.length > 500) return
    onSubmit(trimmed)
    setText('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={userId ? placeholder : 'Login to comment'}
        disabled={!userId}
        maxLength={500}
        className="flex-1 bg-bg border border-border/60 text-text-primary text-[11px] px-3 py-2 outline-none focus:border-primary placeholder:text-text-secondary/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      />
      <span className="text-[9px] text-text-secondary/40 w-7 text-right shrink-0">{text.length}/500</span>
      <button
        onClick={handleSubmit}
        disabled={!text.trim() || !userId || text.trim().length > 500}
        className="text-[10px] font-bold uppercase tracking-wider px-3 py-2 bg-primary text-bg disabled:opacity-20 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shrink-0 min-h-[36px]"
      >
        Post
      </button>
    </div>
  )
}
