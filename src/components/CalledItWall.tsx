import ReputationBadge from './ReputationBadge'
import type { Prediction } from '../types'

export default function CalledItWall({ predictions }: { predictions: Prediction[] }) {
  const correct = predictions
    .filter((p) => p.is_correct && p.status === 'RESOLVED')
    .sort((a, b) => (b.points_earned ?? 0) - (a.points_earned ?? 0))
    .slice(0, 3)

  if (correct.length === 0) return null

  return (
    <div className="border border-border bg-surface p-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-3">
        Called It — Top Predictions
      </h3>

      <div className="flex flex-col gap-2">
        {correct.map((p, i) => {
          const medals = ['#C8FF00', '#C0C0C0', '#CD7F32']
          return (
            <div
              key={p.id}
              className="flex items-center gap-3 border border-border bg-bg p-3"
            >
              <span
                className="text-lg font-extrabold w-6 text-center"
                style={{ color: medals[i] }}
              >
                {i + 1}
              </span>

              <div className="w-8 h-8 bg-primary text-bg flex items-center justify-center font-bold text-xs">
                {p.profiles?.username?.slice(0, 2).toUpperCase() || '??'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">{p.profiles?.username}</span>
                  {p.profiles?.tier && <ReputationBadge tier={p.profiles.tier} size="sm" />}
                </div>
                <div className="text-[11px] text-text-secondary mt-0.5">
                  {p.market}: {p.predicted_value}
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-bold text-primary">
                  +{p.points_earned?.toFixed(0)}
                </div>
                <div className="text-[10px] text-text-secondary uppercase tracking-wider">pts</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
