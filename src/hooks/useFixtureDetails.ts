import { useQuery } from '@tanstack/react-query'
import { callFunction } from '../lib/supabase'

export type FixtureEvent = {
  minute: number
  type: string
  detail: string
  player: string | null
  team: string | null
}

export type Lineup = {
  team: string | null
  formation: string | null
  startingXI: (string | null)[]
  subs: (string | null)[]
}

export type H2HMatch = {
  date: string | null
  home_team: string | null
  away_team: string | null
  home_score: number | null
  away_score: number | null
}

export type FixtureDetails = {
  events: FixtureEvent[]
  lineups: Lineup[]
  h2h: H2HMatch[]
  venue: string | null
  venueCity: string | null
  referee: string | null
  attendance: string | null
}

export const useFixtureDetails = (matchId: string | null) => {
  return useQuery<FixtureDetails>({
    queryKey: ['fixture-details', matchId],
    queryFn: async () => {
      const res = await callFunction<{ success: boolean; data?: FixtureDetails; error?: string }>('get-fixture-details', {
        match_id: matchId!,
      })
      if (!res.success) {
        throw new Error(res.error || 'Failed to load match details')
      }
      return res.data!
    },
    enabled: !!matchId,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })
}
