import { useState, useEffect } from 'react'
import { getAvatarSignedUrl } from '../lib/avatar'
import type { Tier } from '../types'

const colors = ['#C8FF00', '#FF6B35', '#00D4FF', '#FF3CAC', '#7B2FFF', '#00FF94']

const tierBorders: Record<Tier, string> = {
  BRONZE: '#CD7F32',
  SILVER: '#888888',
  GOLD: '#FFD700',
  DIAMOND: '#00D4FF',
  LEGEND: '#C8FF00',
}

const sizes: Record<string, string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-20 h-20 text-xl',
}

function getColor(username: string) {
  const index = username.charCodeAt(0) % colors.length
  return colors[index]
}

export default function InitialsAvatar({
  username,
  avatarUrl,
  tier,
  size = 'md',
}: {
  username: string
  avatarUrl?: string | null
  tier?: Tier
  size?: 'sm' | 'md' | 'lg'
}) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null)
  const [imgFailed, setImgFailed] = useState(false)
  const borderStyle = tier ? `2px solid ${tierBorders[tier]}` : '2px solid transparent'

  useEffect(() => {
    if (!avatarUrl) {
      setResolvedUrl(null)
      return
    }

    // Full external URLs (Google avatar, etc.) work directly
    if (avatarUrl.startsWith('http') && !avatarUrl.includes('/storage/v1/')) {
      setResolvedUrl(avatarUrl)
      return
    }

    // Full Supabase storage public URL — use directly
    if (avatarUrl.includes('/storage/v1/object/public/')) {
      setResolvedUrl(avatarUrl)
      return
    }

    // Storage path — create signed URL
    let cancelled = false
    getAvatarSignedUrl(avatarUrl).then((url) => {
      if (!cancelled) {
        setResolvedUrl(url)
        setImgFailed(false)
      }
    })
    return () => { cancelled = true }
  }, [avatarUrl])

  if (resolvedUrl && !imgFailed) {
    return (
      <img
        src={resolvedUrl}
        alt={username}
        className={`${sizes[size]} rounded-full object-cover shrink-0`}
        style={{ border: borderStyle }}
        onError={() => setImgFailed(true)}
      />
    )
  }

  const dims = { sm: 8, md: 12, lg: 20 }
  const fontSize = { sm: 'text-[10px]', md: 'text-xs', lg: 'text-xl' }
  const w = dims[size]

  return (
    <div
      className={`shrink-0 flex items-center justify-center font-bold text-bg ${fontSize[size]}`}
      style={{
        width: `${w * 4}px`,
        height: `${w * 4}px`,
        borderRadius: '50%',
        backgroundColor: getColor(username),
        border: borderStyle,
      }}
    >
      {username.slice(0, 2).toUpperCase()}
    </div>
  )
}
