import { useSearchParams } from 'react-router-dom'
import { useFeed, useHotTakes } from '../hooks/useFeed'
import FilterStrip from '../components/FilterStrip'
import PredictionCard from '../components/PredictionCard'
import PredictionCardSkeleton from '../components/PredictionCardSkeleton'
import { useRef, useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Feed() {
  const [searchParams, setSearchParams] = useSearchParams()
  const sort = searchParams.get('sort') ?? 'latest'
  const [wcId, setWcId] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('tournaments')
      .select('id')
      .eq('external_id', '1')
      .single()
      .then(({ data }) => {
        if (data) setWcId(data.id)
      })
  }, [])

  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage, isError } = useFeed('all', sort)
  const hotTakes = useHotTakes(sort === 'hot' ? 'all' : '')

  const predictions = sort === 'hot' && hotTakes.data
    ? hotTakes.data.pages.flatMap((p) => p.data)
    : data?.pages.flatMap((p) => p.data) || []

  const observerRef = useRef<IntersectionObserver | null>(null)
  const lastCardRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return
      if (observerRef.current) observerRef.current.disconnect()
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage()
        }
      })
      if (node) observerRef.current.observe(node)
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage]
  )

  const setSort = (s: string) => {
    setSearchParams({ sort: s })
  }

  return (
    <div>
      <FilterStrip sort={sort} onSort={setSort} />

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-4">
          <h1 className="text-lg font-extrabold truncate">{'\u26BD'} FIFA World Cup 2026</h1>
          <p className="text-xs text-text-secondary">
            All predictions &middot; {data?.pages[0]?.count ?? 0} total
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <PredictionCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center text-sm py-12 border border-border bg-surface">
            <div className="text-[#FF4444] font-bold mb-2">Failed to load predictions</div>
            <div className="text-text-secondary">Check your connection and try again</div>
          </div>
        ) : predictions.length === 0 ? (
          <div className="text-center py-12 border border-border bg-surface">
            <div className="text-4xl mb-3">{'\u26BD'}</div>
            <div className="text-sm text-text-secondary mb-1">No predictions yet.</div>
            <div className="text-xs text-text-secondary mb-4">
              Be the first to call a FIFA World Cup 2026 match.
            </div>
            {wcId && (
              <a
                href={`/tournament/${wcId}`}
                className="inline-block px-4 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg"
              >
                Browse Matches {'\u2192'}
              </a>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {predictions.map((prediction, idx) => (
              <div
                key={prediction.id}
                ref={idx === predictions.length - 1 ? lastCardRef : undefined}
              >
                <PredictionCard prediction={prediction} />
              </div>
            ))}
            {isFetchingNextPage && <PredictionCardSkeleton />}
          </div>
        )}
      </div>
    </div>
  )
}
