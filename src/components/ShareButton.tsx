import { useShareCard } from '../hooks/useShareCard'
import ShareCard from './ShareCard'
import type { Prediction } from '../types'

export default function ShareButton({ prediction }: { prediction: Prediction & { profiles?: any; matches?: any } }) {
  const { share, shareRef, isGenerating } = useShareCard()

  return (
    <>
      <ShareCard prediction={prediction} ref={shareRef} />
      <button
        onClick={() => share(prediction)}
        disabled={isGenerating}
        className="flex items-center gap-1.5 text-xs text-text-secondary hover:border-primary hover:text-primary border border-border px-3 py-2 transition-colors disabled:opacity-30 min-h-[36px]"
      >
        {isGenerating ? (
          <span className="w-3 h-3 border border-text-secondary border-t-transparent animate-spin rounded-none inline-block" />
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" y1="2" x2="12" y2="15" />
          </svg>
        )}
        Share
      </button>
    </>
  )
}
