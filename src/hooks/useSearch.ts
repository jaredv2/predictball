import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface SearchResults {
  users: any[]
  matches: any[]
  predictions: any[]
}

export function useSearch(query: string) {
  const [results, setResults] = useState<SearchResults>({ users: [], matches: [], predictions: [] })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (query.length < 2) {
      setResults({ users: [], matches: [], predictions: [] })
      return
    }

    const timer = setTimeout(async () => {
      setIsLoading(true)
      try {
        const [usersRes, matchesRes, predictionsRes] = await Promise.all([
          supabase.from('profiles')
            .select('id, username, tier, reputation_score')
            .ilike('username', `%${query}%`)
            .limit(5),
          supabase.from('matches')
            .select('id, home_team, away_team, kickoff_at, status, tournaments(name)')
            .or(`home_team.ilike.%${query}%,away_team.ilike.%${query}%`)
            .limit(5),
          supabase.from('predictions')
            .select('id, reasoning, market, predicted_value, match_id, profiles(username, tier)')
            .ilike('reasoning', `%${query}%`)
            .limit(5),
        ])

        setResults({
          users: usersRes.data || [],
          matches: matchesRes.data || [],
          predictions: predictionsRes.data || [],
        })
      } catch (err) {
        console.error('Search error:', err)
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  return { ...results, isLoading }
}
