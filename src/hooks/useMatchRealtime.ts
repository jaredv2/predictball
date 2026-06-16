import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Match, Prediction } from '../types'

export function useMatchRealtime(matchId: string) {
  const [match, setMatch] = useState<Match | null>(null)
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [isLive, setIsLive] = useState(false)
  const [scoreFlash, setScoreFlash] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const { data: m } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .single()
      if (m) {
        setMatch(m as Match)
        setIsLive(m.status === 'LIVE')
      }

      const { data: p } = await supabase
        .from('predictions')
        .select('*, profiles(*), matches(*)')
        .eq('match_id', matchId)
        .order('created_at', { ascending: false })
      if (p) setPredictions(p as Prediction[])
    }

    fetchData()

    const matchChannel = supabase
      .channel(`match-${matchId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'matches',
        filter: `id=eq.${matchId}`,
      }, (payload) => {
        const newMatch = payload.new as Match
        setMatch(newMatch)
        setIsLive(newMatch.status === 'LIVE')
        setScoreFlash(true)
        setTimeout(() => setScoreFlash(false), 600)
      })
      .subscribe()

    const predChannel = supabase
      .channel(`predictions-${matchId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'predictions',
        filter: `match_id=eq.${matchId}`,
      }, async (payload) => {
        const newPred = payload.new as Prediction
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', newPred.user_id)
          .single()
        const { data: matchData } = await supabase
          .from('matches')
          .select('*')
          .eq('id', newPred.match_id)
          .single()
        const withProfile = { ...newPred, profiles: profile as any, matches: matchData as any }
        setPredictions((prev) => [withProfile, ...prev])
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'predictions',
        filter: `match_id=eq.${matchId}`,
      }, (payload) => {
        const deletedId = payload.old?.id
        if (deletedId) {
          setPredictions((prev) => prev.filter((p) => p.id !== deletedId))
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(matchChannel)
      supabase.removeChannel(predChannel)
    }
  }, [matchId])

  return { match, predictions, isLive, scoreFlash }
}
