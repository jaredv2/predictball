import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Match, Tournament } from '../types'

export function useMatch(id: string) {
  return useQuery({
    queryKey: ['match', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matches')
        .select('*, tournaments(*)')
        .eq('id', id)
        .single()

      if (error) throw error
      return data as Match & { tournaments: Tournament }
    },
    enabled: !!id,
  })
}

export function useMatches(status?: string) {
  return useQuery({
    queryKey: ['matches', status],
    queryFn: async () => {
      let query = supabase
        .from('matches')
        .select('*, tournaments(*)')
        .order('kickoff_at', { ascending: true })

      if (status) {
        query = query.eq('status', status)
      }

      const { data, error } = await query
      if (error) throw error
      return data as (Match & { tournaments: Tournament })[]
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
