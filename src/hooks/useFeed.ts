import { useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

const PAGE_SIZE = 20

const ROUND_1_VALUES = ['Round 1', 'round_1', 'Regular Season', 'Group Stage', 'Matchday 1']

export function useFeed(tournament: string, sort: string) {
  return useInfiniteQuery({
    queryKey: ['feed', tournament, sort],
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from('predictions')
        .select('*, profiles(*), matches!inner(*, tournaments!inner(*))', { count: 'exact' })
        .or(
          `status.neq.FINISHED,round.in.(${ROUND_1_VALUES.join(',')})`,
          { foreignTable: 'matches' }
        )

      if (tournament && tournament !== 'all') {
        query = query.eq('matches.tournaments.name', tournament)
      }

      if (sort === 'upvoted') {
        query = query.order('upvotes', { ascending: false })
      } else if (sort === 'discussed') {
        query = query.order('downvotes', { ascending: false })
      } else {
        query = query.order('created_at', { ascending: false })
      }

      const from = pageParam * PAGE_SIZE
      const to = from + PAGE_SIZE - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      if (error) throw error

      return { data: data || [], count: count ?? 0, page: pageParam }
    },
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1
      const totalFetched = nextPage * PAGE_SIZE
      return totalFetched < lastPage.count ? nextPage : undefined
    },
    initialPageParam: 0,
  })
}

export function useHotTakes(tournament: string) {
  return useInfiniteQuery({
    queryKey: ['feed', 'hot', tournament],
    queryFn: async ({ pageParam = 0 }) => {
  let query = supabase
    .from('predictions')
    .select('*, profiles(*), matches!inner(*, tournaments!inner(*))', { count: 'exact' })
    .gt('downvotes', 0)
    .order('downvotes', { ascending: false })
    .or(
      `status.neq.FINISHED,round.in.(${ROUND_1_VALUES.join(',')})`,
      { foreignTable: 'matches' }
    )

  if (tournament && tournament !== 'all') {
    query = query.eq('matches.tournaments.name', tournament)
  }

  const from = pageParam * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  query = query.range(from, to)

  const { data, error, count } = await query
  if (error) throw error

  const filtered = (data || []).filter(
    (p: { downvotes: number; upvotes: number }) => p.downvotes > p.upvotes,
  )

  return { data: filtered, count: count ?? 0, page: pageParam }
    },
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1
      const totalFetched = nextPage * PAGE_SIZE
      return totalFetched < lastPage.count ? nextPage : undefined
    },
    initialPageParam: 0,
  })
}
