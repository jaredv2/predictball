import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Prediction } from '../types'

export function usePredictions(matchId?: string) {
  return useQuery({
    queryKey: ['predictions', matchId],
    queryFn: async () => {
      let query = supabase
        .from('predictions')
        .select('*, profiles(*), matches(*)')
        .order('created_at', { ascending: false })

      if (matchId) {
        query = query.eq('match_id', matchId)
      }

      const { data, error } = await query
      if (error) throw error
      return data as (Prediction & { profiles: any; matches: any })[]
    },
  })
}

export function useCreatePrediction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (prediction: {
      match_id: string
      market: string
      predicted_value: string
      reasoning: string
      tags: string[]
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.from('predictions').insert({
        ...prediction,
        user_id: user.id,
      }).select().single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictions'] })
    },
  })
}
