import type { ProfileStats } from '../types'

export default function StatPanel({ stats }: { stats: ProfileStats }) {
  const items = [
    { label: 'Predictions', value: stats.totalPredictions },
    { label: 'Correct', value: `${stats.correctCount} (${stats.accuracyPct}%)` },
    { label: 'Points', value: stats.totalPointsEarned.toLocaleString('en-US', { maximumFractionDigits: 0 }) },
    { label: 'Upsets', value: stats.upsetCalls },
  ]

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => (
        <div key={item.label} className="border border-border bg-bg p-3 text-center">
          <div className="text-lg font-extrabold text-primary">
            {item.value}
          </div>
          <div className="text-[10px] text-text-secondary uppercase tracking-wider font-medium mt-0.5">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  )
}
