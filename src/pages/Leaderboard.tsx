import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { supabase } from '../lib/supabase'
import LeaderboardRow from '../components/LeaderboardRow'

type Tab = 'global' | 'weekly'

export default function Leaderboard() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('global')
  const { data: users, isLoading } = useLeaderboard(tab, undefined)

  useEffect(() => {
    const channel = supabase
      .channel('leaderboard-updates')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
      }, () => {
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const tabs: { key: Tab; label: string }[] = [
    { key: 'global', label: 'All Time' },
    { key: 'weekly', label: 'This Week' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs text-text-secondary hover:text-primary mb-4"
      >
        ← Back
      </button>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">{'\uD83C\uDFC6'}</span>
          <h1 className="text-xl font-extrabold">WC 2026 Leaderboard</h1>
        </div>
        <p className="text-xs text-text-secondary">Top predictors of the World Cup</p>
      </div>

      <div className="flex items-center gap-1 mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
              tab === t.key
                ? 'border-primary text-primary bg-surface'
                : 'border-border text-text-secondary hover:border-primary hover:text-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-surface border border-border animate-pulse" />
          ))}
        </div>
      ) : !users || users.length === 0 ? (
        <div className="text-center text-text-secondary text-sm py-12 border border-border bg-surface">
          No predictors yet. Get predicting!
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {users.map((user, index) => (
            <LeaderboardRow key={user.id} user={user} rank={index} />
          ))}
        </div>
      )}
    </div>
  )
}
