import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { ProfileStats } from '../types'

export function useProfileStats(userId: string) {
  return useQuery({
    queryKey: ['profileStats', userId],
    queryFn: async () => {
      const { data: predictions, error } = await supabase
        .from('predictions')
        .select('*, matches!inner(tournament_id)')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })

      if (error) throw error

      const resolved = predictions.filter((p) => p.status === 'RESOLVED')
      const allTotal = predictions.length
      const total = resolved.length
      const correctCount = resolved.filter((p) => p.is_correct).length
      const accuracyPct = total > 0 ? ((correctCount / total) * 100).toFixed(1) : '0.0'

      const totalPointsEarned = predictions.reduce((sum, p) => sum + (p.points_earned ?? 0), 0)
      const upsetCalls = resolved.filter((p) => p.is_correct && (p.upset_multiplier ?? 1) > 1.3).length

      const marketAccuracy: Record<string, { correct: number; total: number }> = {}
      for (const p of resolved) {
        if (!marketAccuracy[p.market]) marketAccuracy[p.market] = { correct: 0, total: 0 }
        marketAccuracy[p.market].total++
        if (p.is_correct) marketAccuracy[p.market].correct++
      }

      let bestMarket = 'N/A'
      let bestPct = 0
      for (const [market, stats] of Object.entries(marketAccuracy)) {
        if (stats.total >= 5) {
          const pct = stats.correct / stats.total
          if (pct > bestPct) {
            bestPct = pct
            bestMarket = market
          }
        }
      }

      let longestStreak = 0
      let currentStreak = 0
      for (const p of resolved) {
        if (p.is_correct) {
          currentStreak++
          if (currentStreak > longestStreak) longestStreak = currentStreak
        } else {
          currentStreak = 0
        }
      }

      const tournamentIds = new Set(predictions.map((p: any) => p.matches?.tournament_id).filter(Boolean))
      const tournamentsActive = tournamentIds.size

      return {
        totalPredictions: allTotal,
        correctCount,
        accuracyPct,
        totalPointsEarned,
        bestMarket,
        longestStreak,
        upsetCalls,
        tournamentsActive,
      } as ProfileStats
    },
    enabled: !!userId,
  })
}
