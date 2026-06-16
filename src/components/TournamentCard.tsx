import { Link } from 'react-router-dom'
import type { Tournament } from '../types'

export default function TournamentCard({
  tournament,
  predictionCount,
  matchCount,
  banner,
}: {
  tournament: Tournament
  predictionCount: number
  matchCount: number
  banner?: boolean
}) {
  if (banner) {
    return (
      <Link
        to={`/tournament/${tournament.id}`}
        className="block border-2 border-primary bg-surface p-8 hover:bg-primary/5 transition-colors text-center"
      >
        <div className="text-5xl mb-4">🏆</div>
        <h2 className="text-2xl font-extrabold uppercase mb-2">{tournament.name}</h2>
        <p className="text-sm text-text-secondary mb-4">
          {tournament.region} · {tournament.season}
        </p>
        <div className="flex items-center justify-center gap-6 text-xs text-text-secondary">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-primary">{matchCount}</span>
            <span>Matches</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-primary">{predictionCount}</span>
            <span>Predictions</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      to={`/tournament/${tournament.id}`}
      className={`block border bg-surface p-4 hover:border-primary transition-colors ${
        tournament.is_active ? 'border-t-primary border-border' : 'border-border border-t-border'
      }`}
      style={{ borderTopWidth: '3px' }}
    >
      <h3 className="text-sm font-extrabold uppercase leading-tight mb-2">
        {tournament.name}
      </h3>

      <div className="text-[10px] text-text-secondary mb-3">
        {tournament.region} · {tournament.is_active ? 'Active' : 'Inactive'}
        <br />
        {tournament.season}
      </div>

      <div className="text-[10px] text-text-secondary space-y-0.5">
        <div>{predictionCount} predictions</div>
        <div>{matchCount} matches</div>
      </div>
    </Link>
  )
}
