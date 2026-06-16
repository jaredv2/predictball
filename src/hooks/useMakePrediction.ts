import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useToastStore } from '../store/toastStore'
import type { Market } from '../types'

export function useExistingPredictions(matchId: string, market?: string) {
  return useQuery({
    queryKey: ['existingPredictions', matchId, market],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []

      let query = supabase
        .from('predictions')
        .select('market')
        .eq('match_id', matchId)
        .eq('user_id', user.id)

      if (market) {
        query = query.eq('market', market)
      }

      const { data, error } = await query
      if (error) throw error
      return (data || []).map((p) => p.market) as Market[]
    },
    enabled: !!matchId,
  })
}

export function useSubmitPrediction() {
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)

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
      addToast('Prediction locked in!', 'success')
      queryClient.invalidateQueries({ queryKey: ['predictions'] })
      queryClient.invalidateQueries({ queryKey: ['existingPredictions'] })
    },
    onError: () => {
      addToast('Failed to submit prediction', 'error')
    },
  })
}
