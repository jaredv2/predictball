import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Vote, VoteType } from '../types'
import { useToastStore } from '../store/toastStore'

export function useUserVote(predictionId: string, userId?: string) {
  return useQuery({
    queryKey: ['userVote', predictionId],
    queryFn: async () => {
      if (!userId) return null
      const { data, error } = await supabase
        .from('votes')
        .select('*')
        .eq('user_id', userId)
        .eq('prediction_id', predictionId)
        .maybeSingle()
      if (error) throw error
      return data as Vote | null
    },
    enabled: !!predictionId && !!userId,
  })
}

export function useVote() {
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)

  return useMutation({
    mutationFn: async ({ predictionId, type }: { predictionId: string; type: VoteType }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: existing } = await supabase
        .from('votes')
        .select('*')
        .eq('user_id', user.id)
        .eq('prediction_id', predictionId)
        .maybeSingle()

      if (existing) {
        if (existing.type === type) {
          const { error } = await supabase
            .from('votes')
            .delete()
            .eq('id', existing.id)
          if (error) throw error
          return { action: 'removed' as const, type }
        } else {
          const { error } = await supabase
            .from('votes')
            .update({ type })
            .eq('id', existing.id)
          if (error) throw error
          return { action: 'switched' as const, type }
        }
      } else {
        const { error } = await supabase
          .from('votes')
          .insert({ user_id: user.id, prediction_id: predictionId, type })
        if (error) throw error
        return { action: 'created' as const, type }
      }
    },
    onMutate: async ({ predictionId, type }) => {
      await queryClient.cancelQueries({ queryKey: ['predictions'] })
      const previousPredictions = queryClient.getQueryData(['predictions'])
      const previousUserVote = queryClient.getQueryData(['userVote', predictionId])

      queryClient.setQueryData(['userVote', predictionId], (old: Vote | undefined) => {
        if (!old) return { id: 'temp', user_id: '', prediction_id: predictionId, type } as Vote
        if (old.type === type) return null
        return { ...old, type }
      })

      return { previousPredictions, previousUserVote }
    },
    onError: (_err, variables, context) => {
      if (context?.previousPredictions) {
        queryClient.setQueryData(['predictions'], context.previousPredictions)
      }
      if (context?.previousUserVote) {
        queryClient.setQueryData(['userVote', variables.predictionId], context.previousUserVote)
      }
      addToast('Vote failed', 'error')
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ['predictions'] })
      queryClient.invalidateQueries({ queryKey: ['userVote', variables.predictionId] })
    },
  })
}
