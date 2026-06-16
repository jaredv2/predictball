export const WC_2026_GROUPS = [
  { letter: 'A', teams: ['Mexico', 'South Africa', 'South Korea', 'Czechia'] },
  { letter: 'B', teams: ['Canada', 'Bosnia and Herzegovina', 'Qatar', 'Switzerland'] },
  { letter: 'C', teams: ['Brazil', 'Morocco', 'Haiti', 'Scotland'] },
  { letter: 'D', teams: ['United States', 'USA', 'Paraguay', 'Australia', 'Turkey'] },
  { letter: 'E', teams: ['Germany', 'Curacao', 'Ivory Coast', 'Ecuador'] },
  { letter: 'F', teams: ['Netherlands', 'Japan', 'Sweden', 'Tunisia'] },
  { letter: 'G', teams: ['Belgium', 'Egypt', 'Iran', 'New Zealand'] },
  { letter: 'H', teams: ['Spain', 'Cape Verde', 'Saudi Arabia', 'Uruguay'] },
  { letter: 'I', teams: ['France', 'Senegal', 'Iraq', 'Norway'] },
  { letter: 'J', teams: ['Argentina', 'Algeria', 'Austria', 'Jordan'] },
  { letter: 'K', teams: ['Portugal', 'DR Congo', 'Uzbekistan', 'Colombia'] },
  { letter: 'L', teams: ['England', 'Croatia', 'Ghana', 'Panama'] },
]

export const WC_ID = '1'

function normalize(s: string) {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function getGroupByTeam(teamName: string): string | null {
  if (!teamName) return null
  const n = normalize(teamName)
  const group = WC_2026_GROUPS.find((g) =>
    g.teams.some((t) => {
      if (normalize(t) === n) return true
      // Fuzzy: check if one contains the other
      if (n.includes(normalize(t)) || normalize(t).includes(n)) return true
      return false
    })
  )
  return group?.letter ?? null
}

export function getGroupLetter(letter: string) {
  return WC_2026_GROUPS.find((g) => g.letter === letter)
}
