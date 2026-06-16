import { useQuery } from '@tanstack/react-query'
import { callFunction } from '../lib/supabase'

export type Standing = {
  rank: number
  team_name: string
  played: number
  won: number
  drawn: number
  lost: number
  goals_for: number
  goals_against: number
  goal_diff: number
  points: number
  form: string
}

export const useStandings = (tournamentId: string | null) => {
  return useQuery<Standing[]>({
    queryKey: ['standings', tournamentId],
    queryFn: async () => {
      const res = await callFunction<{ success: boolean; standings: Standing[] }>('get-standings', {
        tournament_id: tournamentId!,
      })
      return res.standings
    },
    enabled: !!tournamentId,
    staleTime: 6 * 60 * 60 * 1000,
  })
}
