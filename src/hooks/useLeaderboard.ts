import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { LeaderboardUser, Tournament } from '../types'

export function useLeaderboard(tab: 'global' | 'weekly' | 'tournament', tournamentId?: string) {
  return useQuery({
    queryKey: ['leaderboard', tab, tournamentId],
    queryFn: async () => {
      if (tab === 'tournament') {
        const { data, error } = await supabase
          .from('profiles')
          .select(`
            *,
            predictions!inner(
              points_earned,
              matches!inner(tournament_id)
            )
          `)
          .eq('predictions.status', 'RESOLVED')
          .eq('predictions.matches.tournament_id', tournamentId)
          .order('reputation_score', { ascending: false })
          .limit(100)

        if (error) throw error
        return (data as any[]).map((p) => ({
          ...p,
          prediction_count: p.predictions?.length || 0,
          accuracy_pct: 0,
          points_period: p.predictions?.reduce((sum: number, pred: any) => sum + (pred.points_earned ?? 0), 0) || 0,
        })) as LeaderboardUser[]
      }

      let query = supabase
        .from('profiles')
        .select(`
          *,
          predictions!left(
            points_earned,
            is_correct,
            status,
            created_at
          )
        `)
        .limit(100)

      const { data, error } = await query
      if (error) throw error

      const rows = (data as any[]).map((p) => {
        let preds = (p.predictions || []).filter((pr: any) => pr.status === 'RESOLVED')

        if (tab === 'weekly') {
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
          preds = preds.filter((pr: any) => pr.created_at >= weekAgo)
        }

        const correct = preds.filter((pr: any) => pr.is_correct).length
        const total = preds.length
        const pointsPeriod = preds.reduce((sum: number, pr: any) => sum + (pr.points_earned ?? 0), 0)

        return {
          ...p,
          prediction_count: total,
          accuracy_pct: total > 0 ? (correct / total) * 100 : 0,
          points_period: pointsPeriod,
        }
      })

      rows.sort((a, b) => {
        if (tab === 'global') return b.reputation_score - a.reputation_score
        return b.points_period - a.points_period
      })

      return rows as LeaderboardUser[]
    },
  })
}

export function useTournaments() {
  return useQuery({
    queryKey: ['tournaments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tournaments')
        .select('*')
        .eq('is_active', true)
        .order('name')
      if (error) throw error
      return data as Tournament[]
    },
  })
}
