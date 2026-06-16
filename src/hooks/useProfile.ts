import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Profile, Prediction, UserBadge } from '../types'

export function useProfile(id: string) {
  return useQuery({
    queryKey: ['profile', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data as Profile
    },
    enabled: !!id,
  })
}

export function useCurrentProfile() {
  return useQuery({
    queryKey: ['currentProfile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) throw error
      return data as Profile
    },
  })
}

export function useProfilePredictions(id: string) {
  return useQuery({
    queryKey: ['profilePredictions', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('predictions')
        .select('*, profiles(*), matches!inner(*, tournaments!inner(*))')
        .eq('user_id', id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as (Prediction & { profiles: any; matches: any })[]
    },
    enabled: !!id,
  })
}

export function useProfileBadges(id: string) {
  return useQuery({
    queryKey: ['profileBadges', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_badges')
        .select('*, badges(*)')
        .eq('user_id', id)

      if (error) throw error
      return data as (UserBadge & { badges: any })[]
    },
    enabled: !!id,
  })
}

export function useLeaderboard() {
  return useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('reputation_score', { ascending: false })
        .limit(100)

      if (error) throw error
      return data as Profile[]
    },
  })
}
