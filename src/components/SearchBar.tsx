import { useState, useRef, useEffect } from 'react'
import { useSearch } from '../hooks/useSearch'
import SearchResults from './SearchResults'

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const results = useSearch(query)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (mobileOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [mobileOpen])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      setMobileOpen(false)
    }
  }

  const hasResults = results.users.length > 0 || results.matches.length > 0 || results.predictions.length > 0

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden text-text-secondary hover:text-primary transition-colors p-1"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
      </button>

      <div className="hidden md:block">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search predictions, matches, users..."
          className="w-52 bg-bg border border-border text-text-primary text-xs p-2 outline-none focus:border-primary focus:w-72 transition-all placeholder:text-text-secondary/50"
        />
        {open && query.length >= 2 && hasResults && (
          <SearchResults results={results} query={query} onClose={() => setOpen(false)} />
        )}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-bg flex flex-col md:hidden">
          <div className="flex items-center gap-2 p-4 border-b border-border">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search..."
              autoFocus
              className="flex-1 bg-surface border border-border text-text-primary text-sm p-3 outline-none focus:border-primary placeholder:text-text-secondary/50"
            />
            <button
              onClick={() => { setMobileOpen(false); setQuery('') }}
              className="text-sm font-medium text-text-secondary"
            >
              Cancel
            </button>
          </div>
          {query.length >= 2 && (
            <div className="flex-1 overflow-y-auto">
              <SearchResults results={results} query={query} onClose={() => setMobileOpen(false)} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
