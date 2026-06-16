import { supabase } from './supabase'

const urlCache = new Map<string, string>()

function extractStoragePath(url: string): string | null {
  // https://xxx.supabase.co/storage/v1/object/public/avatars/{userId}/avatar.jpg?t=...
  const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/avatars\/(.+?)(?:\?|$)/)
  return match ? match[1] : null
}

export async function getAvatarSignedUrl(path: string): Promise<string | null> {
  if (!path) return null

  // Full public storage URL — use directly
  if (path.includes('/storage/v1/object/public/')) {
    return path
  }

  // Old public URLs from Supabase storage — extract path and make signed
  if (path.startsWith('http') && path.includes('/storage/v1/')) {
    const extracted = extractStoragePath(path)
    if (extracted) {
      path = extracted
    } else {
      return path
    }
  } else if (path.startsWith('http')) {
    // Google avatar or other external URL
    return path
  }

  // Strip any trailing query params (e.g. "avatar.jpg?t=1234" → "avatar.jpg")
  path = path.split('?')[0]

  const cached = urlCache.get(path)
  if (cached) return cached

  const { data, error } = await supabase.storage
    .from('avatars')
    .createSignedUrl(path, 3600)

  if (error || !data?.signedUrl) {
    return null
  }

  urlCache.set(path, data.signedUrl)
  return data.signedUrl
}

export async function updateAvatarUrl(userId: string, newUrl: string | null): Promise<void> {
  await supabase.from('profiles').update({ avatar_url: newUrl }).eq('id', userId)
  clearAvatarCache()
}

export function clearAvatarCache(path?: string) {
  if (path) {
    urlCache.delete(path)
  } else {
    urlCache.clear()
  }
}
