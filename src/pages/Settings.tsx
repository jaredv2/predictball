import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentProfile } from '../hooks/useProfile'
import { useTournaments } from '../hooks/useTournament'
import { useSettings } from '../hooks/useSettings'
import AvatarUploader from '../components/AvatarUploader'
import type { NotificationPrefs } from '../types'

export default function Settings() {
  const { data: profile, isLoading } = useCurrentProfile()
  const navigate = useNavigate()
  const { data: allTournaments } = useTournaments()
  const settings = useSettings(profile?.id ?? null)

  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>({
    resolved: true, upvoted: true, commented: true,
    matchStarting: true, badge: true, tierUpgrade: true,
  })
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [hasUnsaved, setHasUnsaved] = useState(false)
  const bioRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (profile) {
      setUsername(profile.username)
      setDisplayName((profile as any).display_name || '')
      setBio(profile.bio || '')
      if (profile.notification_prefs) {
        setNotifPrefs(profile.notification_prefs as NotificationPrefs)
      }
    }
  }, [profile])

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsaved) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsaved])

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="h-8 w-32 bg-surface border border-border animate-pulse mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-surface border border-border animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (!profile) {
    navigate('/login')
    return null
  }

  const followedIds = new Set(settings.followedTournaments.map((f) => f.tournament_id))

  const notifItems: { key: keyof NotificationPrefs; label: string }[] = [
    { key: 'resolved', label: 'Prediction resolved' },
    { key: 'upvoted', label: 'Someone upvoted me' },
    { key: 'commented', label: 'Someone commented' },
    { key: 'matchStarting', label: 'Match starting soon' },
    { key: 'badge', label: 'Badge awarded' },
    { key: 'tierUpgrade', label: 'Tier upgrade' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs text-text-secondary hover:text-primary mb-4"
      >
        ← Back
      </button>
      <h1 className="text-xl font-extrabold mb-6">Settings</h1>

      <div className="space-y-6">
        <div className="border border-border bg-surface p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-4">Profile Photo</h2>
          <AvatarUploader
            userId={profile.id}
            currentUrl={profile.avatar_url || null}
            username={profile.username}
            size="md"
          />
        </div>

        <div className="border border-border bg-surface p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-4">Account</h2>

          <div className="mb-4">
            <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1.5">Display Name</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={displayName}
                onChange={(e) => { setDisplayName(e.target.value); setHasUnsaved(true) }}
                className="flex-1 bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary"
                maxLength={40}
              />
              <button
                onClick={() => {
                  settings.updateDisplayName(displayName)
                  setHasUnsaved(false)
                }}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30"
              >
                Save
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1.5">Username</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setHasUnsaved(true) }}
                className="flex-1 bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary"
              />
              <button
                onClick={() => { settings.updateUsername(username); setHasUnsaved(false) }}
                disabled={settings.isUpdatingUsername || !username.trim()}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1.5">
              Bio <span className="font-normal lowercase">(max 160 chars)</span>
            </label>
            <textarea
              ref={bioRef}
              value={bio}
              onChange={(e) => { setBio(e.target.value); setHasUnsaved(true) }}
              onBlur={() => {
                if (bio !== (profile?.bio || '')) {
                  settings.updateBio(bio)
                  setHasUnsaved(false)
                }
              }}
              maxLength={160}
              rows={2}
              className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary resize-none"
            />
            <div className="text-[10px] text-text-secondary mt-1 text-right">{bio.length}/160</div>
          </div>
        </div>

        <div className="border border-border bg-surface p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-4">Tournaments I Follow</h2>
          <div className="flex flex-col gap-1">
            {allTournaments?.map((t) => {
              const isFollowed = followedIds.has(t.id)
              return (
                <button
                  key={t.id}
                  onClick={() => settings.toggleTournament(t.id)}
                  className={`flex items-center justify-between px-3 py-2 text-xs border transition-colors ${
                    isFollowed
                      ? 'border-primary text-primary bg-bg'
                      : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                  }`}
                >
                  <span>{t.name}</span>
                  <span className="text-[10px]">{isFollowed ? 'ON' : 'OFF'}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="border border-border bg-surface p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-4">Notifications</h2>
          <div className="flex flex-col gap-1">
            {notifItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  const newPrefs = { ...notifPrefs, [item.key]: !notifPrefs[item.key] }
                  setNotifPrefs(newPrefs)
                  settings.updateNotificationPrefs(newPrefs)
                }}
                className={`flex items-center justify-between px-3 py-2 text-xs border transition-colors ${
                  notifPrefs[item.key]
                    ? 'border-primary text-primary bg-bg'
                    : 'border-border text-text-secondary'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[10px]">{notifPrefs[item.key] ? 'ON' : 'OFF'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="border border-border bg-surface p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-4">Danger Zone</h2>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[#FF4444] text-[#FF4444] hover:bg-[#FF4444]/10 transition-colors"
          >
            Delete my account
          </button>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-bg/80 flex items-center justify-center p-4">
          <div className="border border-border bg-surface p-6 w-full max-w-sm">
            <h3 className="text-sm font-bold mb-3">Delete Account</h3>
            <p className="text-xs text-text-secondary mb-4">
              Type <span className="font-bold text-text-primary">DELETE</span> to confirm
            </p>
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary mb-4"
              placeholder="Type DELETE"
            />
            <div className="flex gap-2">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
                className="flex-1 py-2 text-xs font-bold uppercase tracking-wider border border-border text-text-secondary hover:border-primary"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteConfirm === 'DELETE') {
                    settings.deleteAccount(undefined)
                  }
                }}
                disabled={deleteConfirm !== 'DELETE' || settings.isDeleting}
                className="flex-1 py-2 text-xs font-bold uppercase tracking-wider bg-[#FF4444] text-white disabled:opacity-30"
              >
                {settings.isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
