import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY env vars')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const callFunction = async <T>(
  name: string,
  params?: Record<string, string>,
): Promise<T> => {
  const { data: { session } } = await supabase.auth.getSession()

  const res = await fetch(`${supabaseUrl}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session?.access_token ?? supabaseAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: params ? JSON.stringify(params) : undefined,
  })

  if (!res.ok) throw new Error(`Edge function error: ${res.status} ${name}`)
  return res.json()
}
