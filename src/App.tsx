import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Navbar from './components/Navbar'
import ToastContainer from './components/ToastContainer'
import Login from './pages/Login'
import Feed from './pages/Feed'
import MatchPage from './pages/Match'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import Tournaments from './pages/Tournaments'
import Tournament from './pages/Tournament'
import Settings from './pages/Settings'
import Onboarding from './pages/Onboarding'
import OnboardingGuard from './components/onboarding/OnboardingGuard'
import AlreadyOnboardedGuard from './components/onboarding/AlreadyOnboardedGuard'

const queryClient = new QueryClient()

function AuthGuard({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<boolean | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(!!session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(!!session)
      if (session?.user) {
        const googleAvatarUrl = session.user.user_metadata?.avatar_url ?? null
        if (googleAvatarUrl) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('avatar_url')
            .eq('id', session.user.id)
            .single()
          if (!profile?.avatar_url) {
            await supabase.from('profiles').update({ avatar_url: googleAvatarUrl }).eq('id', session.user.id)
          }
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  if (session === null) {
    return <div className="min-h-screen bg-bg flex items-center justify-center text-text-secondary text-sm">Loading...</div>
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <ToastContainer />
    </>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/onboarding" element={
            <AuthGuard>
              <AlreadyOnboardedGuard>
                <Onboarding />
              </AlreadyOnboardedGuard>
            </AuthGuard>
          } />
          <Route path="/feed" element={<AuthGuard><OnboardingGuard><AppLayout><Feed /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/match/:id" element={<AuthGuard><OnboardingGuard><AppLayout><MatchPage /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/profile/:id" element={<AuthGuard><OnboardingGuard><AppLayout><Profile /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/leaderboard" element={<AuthGuard><OnboardingGuard><AppLayout><Leaderboard /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/tournaments" element={<AuthGuard><OnboardingGuard><AppLayout><Tournaments /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/tournament/:id" element={<AuthGuard><OnboardingGuard><AppLayout><Tournament /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/settings" element={<AuthGuard><OnboardingGuard><AppLayout><Settings /></AppLayout></OnboardingGuard></AuthGuard>} />
          <Route path="/" element={<Navigate to="/feed" replace />} />
          <Route path="*" element={<Navigate to="/feed" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
