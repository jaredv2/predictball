import type { Tier } from '../types'

const tierColors: Record<Tier, { bg: string; text: string }> = {
  BRONZE: { bg: '#CD7F32', text: '#FFFFFF' },
  SILVER: { bg: '#C0C0C0', text: '#0D0D0D' },
  GOLD: { bg: '#FFD700', text: '#0D0D0D' },
  DIAMOND: { bg: '#B9F2FF', text: '#0D0D0D' },
  LEGEND: { bg: '#C8FF00', text: '#0D0D0D' },
}

export default function ReputationBadge({ tier, size = 'sm' }: { tier: Tier; size?: 'sm' | 'md' | 'lg' }) {
  const colors = tierColors[tier] || tierColors.BRONZE
  const px = size === 'sm' ? 'px-2 py-0.5' : size === 'md' ? 'px-3 py-1' : 'px-4 py-1.5'
  const fs = size === 'sm' ? 'text-[11px]' : size === 'md' ? 'text-xs' : 'text-sm'

  return (
    <span
      className={`inline-block font-bold tracking-wider ${px} ${fs}`}
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {tier}
    </span>
  )
}
