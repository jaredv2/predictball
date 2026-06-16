import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useToastStore } from '../store/toastStore'
import type { Tournament, TournamentFollow, NotificationPrefs } from '../types'

export function useSettings(userId: string | null) {
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)

  const followedTournaments = useQuery({
    queryKey: ['followedTournaments', userId],
    queryFn: async () => {
      if (!userId) return []
      const { data } = await supabase
        .from('tournament_follows')
        .select('*, tournaments(*)')
        .eq('user_id', userId)
      return (data || []) as (TournamentFollow & { tournaments: Tournament })[]
    },
    enabled: !!userId,
  })

  const toggleTournament = useMutation({
    mutationFn: async (tournamentId: string) => {
      if (!userId) return
      const existing = await supabase
        .from('tournament_follows')
        .select('*')
        .eq('user_id', userId)
        .eq('tournament_id', tournamentId)
        .maybeSingle()

      if (existing.data) {
        await supabase
          .from('tournament_follows')
          .delete()
          .eq('user_id', userId)
          .eq('tournament_id', tournamentId)
      } else {
        await supabase
          .from('tournament_follows')
          .insert({ user_id: userId, tournament_id: tournamentId })
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followedTournaments'] })
    },
  })

  const updateUsername = useMutation({
    mutationFn: async (username: string) => {
      if (!userId) return
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .neq('id', userId)
        .maybeSingle()

      if (existing) throw new Error('Username already taken')

      const { error } = await supabase
        .from('profiles')
        .update({ username })
        .eq('id', userId)
      if (error) throw error
    },
    onSuccess: () => {
      addToast('Username updated', 'success')
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['currentProfile'] })
    },
    onError: (err: Error) => {
      addToast(err.message, 'error')
    },
  })

  const updateDisplayName = useMutation({
    mutationFn: async (display_name: string) => {
      if (!userId) return
      const { error } = await supabase
        .from('profiles')
        .update({ display_name })
        .eq('id', userId)
      if (error) throw error
    },
    onSuccess: () => {
      addToast('Display name updated', 'success')
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['currentProfile'] })
    },
  })

  const updateBio = useMutation({
    mutationFn: async (bio: string) => {
      if (!userId) return
      const { error } = await supabase
        .from('profiles')
        .update({ bio })
        .eq('id', userId)
      if (error) throw error
    },
    onSuccess: () => {
      addToast('Bio updated', 'success')
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  const updateNotificationPrefs = useMutation({
    mutationFn: async (prefs: NotificationPrefs) => {
      if (!userId) return
      const { error } = await supabase
        .from('profiles')
        .update({ notification_prefs: prefs })
        .eq('id', userId)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  const deleteAccount = useMutation({
    mutationFn: async () => {
      if (!userId) return
      const { error } = await supabase.rpc('delete_user_data', { user_id: userId })
      if (error) throw error
      await supabase.auth.signOut()
    },
    onSuccess: () => {
      window.location.href = '/login'
    },
    onError: (err: Error) => {
      addToast(err.message, 'error')
    },
  })

  return {
    followedTournaments: followedTournaments.data || [],
    toggleTournament: toggleTournament.mutate,
    updateUsername: updateUsername.mutate,
    isUpdatingUsername: updateUsername.isPending,
    updateDisplayName: updateDisplayName.mutate,
    isUpdatingDisplayName: updateDisplayName.isPending,
    updateBio: updateBio.mutate,
    isUpdatingBio: updateBio.isPending,
    updateNotificationPrefs: updateNotificationPrefs.mutate,
    deleteAccount: deleteAccount.mutate,
    isDeleting: deleteAccount.isPending,
  }
}
