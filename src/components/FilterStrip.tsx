export default function FilterStrip({
  sort,
  onSort,
}: {
  sort: string
  onSort: (s: string) => void
}) {
  const sorts = [
    { key: 'latest', label: 'Latest' },
    { key: 'upvoted', label: 'Most Upvoted' },
    { key: 'discussed', label: 'Most Discussed' },
    { key: 'hot', label: 'Hot Takes' },
  ]

  return (
    <div className="sticky top-14 z-40 bg-bg border-b border-border py-2">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex gap-1 overflow-x-auto scrollbar-none">
          {sorts.map((s) => (
            <button
              key={s.key}
              onClick={() => onSort(s.key)}
              className={`shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-colors min-h-[44px] flex items-center ${
                sort === s.key
                  ? 'border-primary text-primary'
                  : 'border-border text-text-secondary hover:border-primary hover:text-primary'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
