import { useVote, useUserVote } from '../hooks/useVote'
import { supabase } from '../lib/supabase'
import { useEffect, useRef, useState } from 'react'

export default function VoteButtons({ predictionId, upvotes, downvotes }: {
  predictionId: string
  upvotes: number
  downvotes: number
}) {
  const [userId, setUserId] = useState<string | null>(null)
  const { data: userVote } = useUserVote(predictionId, userId ?? undefined)
  const voteMutation = useVote()
  const [localUp, setLocalUp] = useState(upvotes)
  const [localDown, setLocalDown] = useState(downvotes)
  const [localVoteType, setLocalVoteType] = useState<'UPVOTE' | 'DOWNVOTE' | null>(null)
  const initialized = useRef(false)

  useEffect(() => {
    setLocalUp(upvotes)
    setLocalDown(downvotes)
  }, [upvotes, downvotes])

  useEffect(() => {
    if (userVote && !initialized.current) {
      setLocalVoteType(userVote.type)
      initialized.current = true
    }
  }, [userVote])

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
  }, [])

  const handleVote = (type: 'UPVOTE' | 'DOWNVOTE') => {
    if (!userId) return

    const prev = localVoteType

    if (prev === type) {
      setLocalVoteType(null)
      if (type === 'UPVOTE') setLocalUp((v) => Math.max(0, v - 1))
      else setLocalDown((v) => Math.max(0, v - 1))
    } else {
      setLocalVoteType(type)
      if (type === 'UPVOTE') {
        setLocalUp((v) => v + 1)
        if (prev === 'DOWNVOTE') setLocalDown((v) => Math.max(0, v - 1))
      } else {
        setLocalDown((v) => v + 1)
        if (prev === 'UPVOTE') setLocalUp((v) => Math.max(0, v - 1))
      }
    }

    voteMutation.mutate({ predictionId, type })
  }

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => handleVote('UPVOTE')}
        disabled={!userId}
        className={`flex items-center gap-1.5 text-sm font-medium transition-colors px-2 py-1.5 min-h-[36px] min-w-[36px] justify-center ${
          !userId ? 'opacity-30 cursor-not-allowed' :
          localVoteType === 'UPVOTE' ? 'text-primary' : 'text-text-secondary hover:text-primary'
        }`}
        title={!userId ? 'Login to vote' : ''}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill={localVoteType === 'UPVOTE' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
        </svg>
        {localUp}
      </button>
      <button
        onClick={() => handleVote('DOWNVOTE')}
        disabled={!userId}
        className={`flex items-center gap-1.5 text-sm font-medium transition-colors px-2 py-1.5 min-h-[36px] min-w-[36px] justify-center ${
          !userId ? 'opacity-30 cursor-not-allowed' :
          localVoteType === 'DOWNVOTE' ? 'text-[#FF4444]' : 'text-text-secondary hover:text-[#FF4444]'
        }`}
        title={!userId ? 'Login to vote' : ''}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill={localVoteType === 'DOWNVOTE' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" />
        </svg>
        {localDown}
      </button>
    </div>
  )
}
