import { WC_2026_GROUPS } from '../../lib/wcGroups'
import { getFlagUrl } from '../../lib/countryFlags'

export default function StepTournaments({
  selectedGroups,
  onToggleGroup,
  onSkip,
}: {
  selectedGroups: string[]
  onToggleGroup: (letter: string) => void
  onSkip: () => void
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-4xl mb-3">{'\uD83C\uDF0D'}</div>
      <h2 className="text-lg font-bold mb-1">Which groups are you most excited about?</h2>
      <p className="text-xs text-text-secondary mb-6">Pick your favourites to personalise your feed</p>

      <div className="grid grid-cols-3 gap-2 w-full">
        {WC_2026_GROUPS.map((group) => {
          const selected = selectedGroups.includes(group.letter)
          return (
            <button
              key={group.letter}
              onClick={() => onToggleGroup(group.letter)}
              className={`flex flex-col items-center p-3 border text-center transition-all ${
                selected
                  ? 'border-primary bg-surface'
                  : 'border-border bg-surface hover:border-primary/50'
              }`}
            >
              {selected && (
                <div className="w-4 h-4 bg-primary flex items-center justify-center mb-1">
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="#0D0D0D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <span className="text-sm font-bold text-primary mb-1">Group {group.letter}</span>
              {group.teams.map((team) => {
                const flagUrl = getFlagUrl(team, '20x15')
                return (
                  <span key={team} className="text-[10px] text-text-secondary flex items-center gap-1">
                    {flagUrl ? (
                      <img src={flagUrl} alt="" className="w-3 h-2 object-cover" />
                    ) : null}
                    {team}
                  </span>
                )
              })}
            </button>
          )
        })}
      </div>

      <button
        onClick={onSkip}
        className="mt-4 text-xs text-text-secondary hover:text-primary border border-border px-4 py-1.5 transition-colors"
      >
        Skip — show all matches
      </button>
    </div>
  )
}
