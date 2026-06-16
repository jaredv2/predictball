import type { Badge, UserBadge } from '../types'

const allBadgeDefs: { key: string; name: string; emoji: string; description: string }[] = [
  { key: 'SNIPER', name: 'Sniper', emoji: '🎯', description: '70%+ accuracy over 50+ predictions' },
  { key: 'UPSET_KING', name: 'Upset King', emoji: '⚡', description: 'Called 10+ upsets correctly' },
  { key: 'ANALYST', name: 'Analyst', emoji: '📊', description: 'Insight score in top 10% of platform' },
  { key: 'ON_FIRE', name: 'On Fire', emoji: '🔥', description: '5 correct predictions in a row' },
  { key: 'EARLY_BIRD', name: 'Early Bird', emoji: '🐦', description: '20+ predictions made 48h+ before kickoff' },
  { key: 'GLOBAL', name: 'Global', emoji: '🌍', description: 'Active across 5+ different tournaments' },
]

export default function BadgeRow({ userBadges }: { userBadges: (UserBadge & { badges?: Badge })[] }) {
  const earnedKeys = new Set(userBadges.map((ub) => ub.badges?.key))

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
      {allBadgeDefs.map((bd) => {
        const earned = earnedKeys.has(bd.key)
        return (
          <div
            key={bd.key}
            title={bd.description}
            className={`shrink-0 w-20 border p-2 text-center transition-colors ${
              earned
                ? 'border-primary bg-surface'
                : 'border-border bg-bg opacity-40'
            }`}
          >
            <div className="text-lg mb-1">{earned ? bd.emoji : '🔒'}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider">{bd.name}</div>
          </div>
        )
      })}
    </div>
  )
}
