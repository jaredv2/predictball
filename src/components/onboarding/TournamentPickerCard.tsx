const TOURNAMENT_EMOJI: Record<string, string> = {
  'FIFA World Cup': '\uD83C\uDF0D',
  'UEFA Champions League': '\u2B50',
  'UEFA Europa League': '\uD83D\uDD36',
  'Africa Cup of Nations': '\uD83C\uDF0D',
  'Premier League': '\uD83C\uDFF4\uDB40\uDC67\uDB40\uDC62\uDB40\uDC65\uDB40\uDC6E\uDB40\uDC67\uDB40\uDC7F',
  'La Liga': '\uD83C\uDDEA\uD83C\uDDF8',
  'Serie A': '\uD83C\uDDEE\uD83C\uDDF9',
  'Bundesliga': '\uD83C\uDDE9\uD83C\uDDEA',
  'Ligue 1': '\uD83C\uDDEB\uD83C\uDDF7',
}

export default function TournamentPickerCard({
  id,
  name,
  region,
  selected,
  onToggle,
}: {
  id: string
  name: string
  region?: string | null
  selected: boolean
  onToggle: (id: string) => void
}) {
  const emoji = TOURNAMENT_EMOJI[name] || '\u26BD'

  return (
    <button
      onClick={() => onToggle(id)}
      className={`relative flex flex-col items-center justify-center p-4 border text-center transition-all ${
        selected
          ? 'border-primary bg-surface'
          : 'border-border bg-surface hover:border-primary/50'
      }`}
    >
      {selected && (
        <div className="absolute top-2 right-2 w-4 h-4 bg-primary flex items-center justify-center">
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="#0D0D0D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
      <span className="text-2xl mb-1">{emoji}</span>
      <span className="text-xs font-semibold text-text-primary leading-tight">{name}</span>
      {region && (
        <span className="text-[10px] text-text-secondary mt-0.5">{region}</span>
      )}
    </button>
  )
}
