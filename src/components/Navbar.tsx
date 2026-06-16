import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCurrentProfile } from '../hooks/useProfile'
import { useAvatarUrl } from '../hooks/useAvatarUrl'
import SearchBar from './SearchBar'
import NotificationBell from './NotificationBell'

function NavbarAvatar({ username, avatarUrl }: { username: string; avatarUrl?: string | null }) {
  const resolved = useAvatarUrl(avatarUrl)
  if (resolved) {
    return <img src={resolved} alt={username} className="w-8 h-8 rounded-full object-cover" />
  }
  return (
    <div className="w-8 h-8 bg-primary text-bg flex items-center justify-center font-bold text-sm">
      {username.slice(0, 2).toUpperCase()}
    </div>
  )
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: profile } = useCurrentProfile()
  const navigate = useNavigate()
  const [wcTournamentId, setWcTournamentId] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('tournaments')
      .select('id')
      .eq('external_id', '1')
      .single()
      .then(({ data }) => {
        if (data) setWcTournamentId(data.id)
      })
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <nav className="border-b border-border bg-bg sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/feed" className="text-xl font-extrabold tracking-tight text-primary">
            PREDICTBALL
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/feed" className="text-sm font-medium text-text-secondary hover:text-primary transition-colors">
            Feed
          </Link>
          {wcTournamentId && (
            <Link to={`/tournament/${wcTournamentId}`} className="text-sm font-medium text-text-secondary hover:text-primary transition-colors">
              Matches
            </Link>
          )}
          <Link to="/leaderboard" className="text-sm font-medium text-text-secondary hover:text-primary transition-colors">
            Leaderboard
          </Link>
          {profile && (
            <Link to={`/profile/${profile.id}`} className="text-sm font-medium text-text-secondary hover:text-primary transition-colors">
              Profile
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <SearchBar />
          {profile && <NotificationBell />}
          {profile ? (
            <>
              <Link to={`/settings`} className="hidden md:flex text-[10px] text-text-secondary hover:text-primary transition-colors">
                Settings
              </Link>
              <Link to={`/profile/${profile.id}`} className="hidden md:flex items-center gap-2">
                <NavbarAvatar username={profile.username} avatarUrl={profile.avatar_url} />
              </Link>
              <button onClick={handleSignOut} className="text-[10px] text-text-secondary hover:text-primary transition-colors md:block hidden">
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-medium text-primary">Sign In</Link>
          )}

          <button
            className="md:hidden text-text-primary p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-2 flex flex-col">
          <Link to="/feed" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-primary py-3 min-h-[44px] flex items-center">
            Feed
          </Link>
          {wcTournamentId && (
            <Link to={`/tournament/${wcTournamentId}`} onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-primary py-3 min-h-[44px] flex items-center">
              Matches
            </Link>
          )}
          <Link to="/leaderboard" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-primary py-3 min-h-[44px] flex items-center">
            Leaderboard
          </Link>
          {profile && (
            <Link to={`/profile/${profile.id}`} onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-primary py-3 min-h-[44px] flex items-center">
              Profile
            </Link>
          )}
          {profile && (
            <Link to="/settings" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-primary py-3 min-h-[44px] flex items-center">
              Settings
            </Link>
          )}
          {profile && (
            <button onClick={handleSignOut} className="text-sm text-left text-text-secondary hover:text-primary py-3 min-h-[44px] flex items-center">
              Sign Out
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
