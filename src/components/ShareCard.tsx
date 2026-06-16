import { useState, useEffect } from 'react'
import type { Prediction } from '../types'
import { getFlag, getFlagUrl } from '../lib/flags'
import { getAvatarSignedUrl } from '../lib/avatar'

const marketLabels: Record<string, string> = {
  WINNER: 'Match Winner',
  SCORELINE: 'Scoreline',
  FIRST_SCORER: 'First Scorer',
  TOURNAMENT_WINNER: 'Tournament Winner',
}

export default function ShareCard({
  prediction,
  ref,
}: {
  prediction: Prediction & { profiles?: any; matches?: any }
  ref: React.RefObject<HTMLDivElement | null>
}) {
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null)

  useEffect(() => {
    const raw = prediction.profiles?.avatar_url
    if (!raw) { setAvatarSrc(null); return }
    if (raw.startsWith('http')) { setAvatarSrc(raw); return }
    getAvatarSignedUrl(raw).then(setAvatarSrc)
  }, [prediction.profiles?.avatar_url])

  const homeFlag = prediction.matches ? getFlagUrl(prediction.matches.home_team, '80x60') : null
  const awayFlag = prediction.matches ? getFlagUrl(prediction.matches.away_team, '80x60') : null
  const homeFlagEmoji = prediction.matches ? getFlag(prediction.matches.home_team) : ''
  const awayFlagEmoji = prediction.matches ? getFlag(prediction.matches.away_team) : ''

  const renderFlag = (url: string | null, emoji: string) => {
    if (url) {
      return (
        <img
          src={url}
          alt=""
          style={{ width: 40, height: 30, objectFit: 'cover', display: 'inline-block', verticalAlign: 'middle' }}
        />
      )
    }
    return emoji ? <span style={{ fontSize: 24 }}>{emoji}</span> : null
  }

  return (
    <div
      ref={ref}
      style={{
        width: 1200,
        height: 630,
        backgroundColor: '#0D0D0D',
        color: '#FFFFFF',
        fontFamily: 'Inter, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '48px 64px',
        position: 'absolute',
        left: '-9999px',
        top: '-9999px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
        <span style={{ fontSize: 20 }}>{'\u26BD'}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#C8FF00', textTransform: 'uppercase', letterSpacing: 2 }}>
          PredictBall
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt=""
            style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: 40, height: 40, borderRadius: '50%', backgroundColor: '#C8FF00', color: '#0D0D0D',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 14,
          }}>
            {prediction.profiles?.username?.slice(0, 2).toUpperCase() || '??'}
          </div>
        )}
        <div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>
            @{prediction.profiles?.username || 'Unknown'}
          </div>
          <div style={{ color: '#888888', fontSize: 12 }}>
            {prediction.profiles?.tier || 'BRONZE'} Tier
          </div>
        </div>
      </div>

      <div style={{ fontSize: 12, color: '#888888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
        {marketLabels[prediction.market] || prediction.market}
        {prediction.matches && (
          <> · {renderFlag(homeFlag, homeFlagEmoji)} {prediction.matches.home_team} vs {renderFlag(awayFlag, awayFlagEmoji)} {prediction.matches.away_team}</>
        )}
      </div>

      <div style={{ fontSize: 72, fontWeight: 800, color: '#C8FF00', marginBottom: 24 }}>
        {prediction.predicted_value}
      </div>

      <div style={{ fontSize: 14, color: '#888888', lineHeight: 1.5, marginBottom: 32, maxWidth: 500 }}>
        {prediction.reasoning ? (
          `"${prediction.reasoning.slice(0, 120)}${prediction.reasoning.length > 120 ? '...' : ''}"`
        ) : (
          `"No reasoning provided"`
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#888888', fontSize: 12 }}>
        <span>&#9650; {prediction.upvotes} upvotes</span>
        {prediction.tags?.slice(0, 3).map((tag) => (
          <span key={tag} style={{ color: '#C8FF00' }}>#{tag}</span>
        ))}
      </div>

      <div style={{ marginTop: 'auto', fontSize: 11, color: '#555555' }}>
        predictball.com
      </div>
    </div>
  )
}
