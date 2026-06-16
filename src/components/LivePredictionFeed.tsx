import type { Prediction } from '../types'
import PredictionCard from './PredictionCard'

export default function LivePredictionFeed({ predictions }: { predictions: Prediction[] }) {
  if (predictions.length === 0) {
    return (
      <div className="text-center text-text-secondary text-sm py-8 border border-border bg-surface">
        No predictions yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {predictions.map((prediction, idx) => (
        <div key={prediction.id} className={idx === 0 ? 'animate-slide-in' : ''}>
          <PredictionCard prediction={prediction} />
        </div>
      ))}
    </div>
  )
}
