import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AlreadyOnboardedGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'ok' | 'redirect'>('loading')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        setStatus('ok')
        return
      }
      Promise.resolve(
        supabase
          .from('profiles')
          .select('onboarding_complete')
          .eq('id', user.id)
          .single()
      ).then(({ data, error }) => {
        if (error) throw error
        setStatus(data?.onboarding_complete ? 'redirect' : 'ok')
      }).catch(() => setStatus('ok'))
    })
  }, [])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center text-text-secondary text-sm">Loading...</div>
    )
  }

  if (status === 'redirect') {
    return <Navigate to="/feed" replace />
  }

  return <>{children}</>
}
