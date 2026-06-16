import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Comment } from '../types'
import { useToastStore } from '../store/toastStore'

function buildCommentTree(comments: Comment[]): Comment[] {
  const map = new Map<string, Comment>()
  const roots: Comment[] = []

  for (const c of comments) {
    map.set(c.id, { ...c, replies: [] })
  }

  for (const c of map.values()) {
    if (c.parent_id && map.has(c.parent_id)) {
      map.get(c.parent_id)!.replies!.push(c)
    } else if (!c.parent_id) {
      roots.push(c)
    }
  }

  roots.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
  for (const root of roots) {
    root.replies?.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
  }

  return roots
}

export function useComments(predictionId: string) {
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)

  const { data: comments, isLoading } = useQuery({
    queryKey: ['comments', predictionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('comments')
        .select('*, profiles(*)')
        .eq('prediction_id', predictionId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return buildCommentTree(data as Comment[])
    },
    enabled: !!predictionId,
  })

  useEffect(() => {
    const channel = supabase
      .channel(`comments-${predictionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'comments',
        filter: `prediction_id=eq.${predictionId}`,
      }, async (payload) => {
        const newComment = payload.new as Comment
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', newComment.user_id)
          .single()
        newComment.profiles = profile
        queryClient.setQueryData(['comments', predictionId], (old: Comment[] | undefined) => {
          if (!old) return [newComment]
          return buildCommentTree([...old, newComment])
        })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [predictionId, queryClient])

  const addCommentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.from('comments').insert({
        user_id: user.id,
        prediction_id: predictionId,
        parent_id: parentId || null,
        content,
      }).select().single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', predictionId] })
    },
    onError: () => {
      addToast('Failed to add comment', 'error')
    },
  })

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', predictionId] })
    },
  })

  return {
    comments: comments || [],
    isLoading,
    addComment: addCommentMutation.mutate,
    deleteComment: deleteCommentMutation.mutate,
    isAdding: addCommentMutation.isPending,
  }
}
