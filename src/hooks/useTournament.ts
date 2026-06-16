import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Match, Tournament, Prediction, Profile } from '../types'

export function useTournamentPage(id: string) {
  return useQuery({
    queryKey: ['tournament', id],
    queryFn: async () => {
      const { data: tournament, error: tError } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', id)
        .single()

      if (tError) throw tError

      const { data: matchRows, error: mError } = await supabase
        .from('matches')
        .select('*')
        .eq('tournament_id', id)

      // Sort: FINISHED (newest first) → LIVE → UPCOMING (earliest first)
      const statusOrder = { LIVE: 0, UPCOMING: 1, FINISHED: 2 }
      const matches = (matchRows || []).sort((a, b) => {
        const sa = statusOrder[a.status as keyof typeof statusOrder] ?? 3
        const sb = statusOrder[b.status as keyof typeof statusOrder] ?? 3
        if (sa !== sb) return sa - sb
        if (a.status === 'FINISHED') {
          return new Date(b.kickoff_at).getTime() - new Date(a.kickoff_at).getTime()
        }
        return new Date(a.kickoff_at).getTime() - new Date(b.kickoff_at).getTime()
      })

      if (mError) throw mError

      const { data: predictions, error: pError } = await supabase
        .from('predictions')
        .select('*, profiles(*), matches!inner(*)')
        .eq('matches.tournament_id', id)
        .order('created_at', { ascending: false })

      if (pError) throw pError

      const grouped = (matches as Match[]).reduce((acc, match) => {
        const round = match.round ?? 'Group Stage'
        if (!acc[round]) acc[round] = []
        acc[round].push(match)
        return acc
      }, {} as Record<string, Match[]>)

      const totalPredictions = predictions.length
      const totalMatches = matches.length

      const matchPredCounts = (matches as Match[]).map((m) => ({
        matchId: m.id,
        count: predictions.filter((p) => p.match_id === m.id).length,
      }))
      matchPredCounts.sort((a, b) => b.count - a.count)
      const mostPredictedMatch = matchPredCounts[0]?.matchId || null

      const userPoints: Record<string, number> = {}
      for (const p of predictions) {
        if (p.status === 'RESOLVED' && p.is_correct) {
          userPoints[p.user_id] = (userPoints[p.user_id] || 0) + (p.points_earned ?? 0)
        }
      }
      let topPredictorId = ''
      let topPoints = 0
      for (const [uid, pts] of Object.entries(userPoints)) {
        if (pts > topPoints) {
          topPoints = pts
          topPredictorId = uid
        }
      }

      let topPredictor: Profile | null = null
      if (topPredictorId) {
        const { data: tp } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', topPredictorId)
          .single()
        topPredictor = tp
      }

      return {
        tournament: tournament as Tournament,
        matches: matches as Match[],
        predictions: predictions as (Prediction & { profiles?: any; matches?: any })[],
        grouped,
        stats: {
          totalPredictions,
          totalMatches,
          mostPredictedMatch,
          topPredictor,
          topPoints,
        },
        isLoading: false,
      }
    },
    enabled: !!id,
  })
}

export function useTournaments() {
  return useQuery({
    queryKey: ['tournaments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tournaments')
        .select('*')
        .order('name')

      if (error) throw error
      return data as Tournament[]
    },
  })
}
