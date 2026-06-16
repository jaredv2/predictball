import { useState, useEffect } from 'react'
import { getAvatarSignedUrl } from '../lib/avatar'

export function useAvatarUrl(path: string | null | undefined): string | null {
  const [resolved, setResolved] = useState<string | null>(null)

  useEffect(() => {
    if (!path) {
      setResolved(null)
      return
    }

    // Full Supabase storage public URL — use directly
    if (path.includes('/storage/v1/object/public/')) {
      setResolved(path)
      return
    }

    // Full external URL (Google avatar, etc.) — use directly
    if (path.startsWith('http')) {
      setResolved(path)
      return
    }

    // Storage path — create signed URL
    let cancelled = false
    getAvatarSignedUrl(path).then((url) => {
      if (!cancelled) setResolved(url)
    })
    return () => { cancelled = true }
  }, [path])

  return resolved
}
