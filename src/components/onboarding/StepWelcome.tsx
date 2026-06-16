import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import AvatarUploader from '../AvatarUploader'

export default function StepWelcome({
  userId,
  displayName,
  onDisplayNameChange,
  username,
  onUsernameChange,
  usernameAvailable,
  checkingUsername,
  isValidUsername,
}: {
  userId: string
  displayName: string
  onDisplayNameChange: (v: string) => void
  username: string
  onUsernameChange: (v: string) => void
  usernameAvailable: boolean | null
  checkingUsername: boolean
  isValidUsername: boolean
}) {
  const [googleAvatar, setGoogleAvatar] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const meta = session?.user?.user_metadata
      setGoogleAvatar(meta?.avatar_url ?? null)
      if (!displayName && meta?.full_name) onDisplayNameChange(meta.full_name)
      if (!username && meta?.email) {
        const prefix = meta.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 20)
        onUsernameChange(prefix)
      }
    })
  }, [])

  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-4xl mb-3">{'\uD83D\uDC4B'}</div>
      <h2 className="text-lg font-bold mb-1">Welcome to PredictBall</h2>
      <p className="text-xs text-text-secondary mb-6">Build your reputation. Call it right.</p>

      <div className="mb-6 w-full flex justify-center">
        <AvatarUploader
          userId={userId}
          currentUrl={googleAvatar}
          username={username || '?'}
          size="lg"
        />
      </div>

      <div className="w-full space-y-3">
        <div className="text-left">
          <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider block mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => onDisplayNameChange(e.target.value)}
            placeholder="Your display name"
            maxLength={40}
            className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary placeholder:text-text-secondary/50"
          />
        </div>

        <div className="text-left">
          <label className="text-[11px] font-medium text-text-secondary uppercase tracking-wider block mb-1.5">
            Username
          </label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-text-secondary">@</span>
            <input
              type="text"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              placeholder="username"
              maxLength={20}
              className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 pl-7 outline-none focus:border-primary placeholder:text-text-secondary/50"
            />
          </div>
          <div className="h-[18px]">
            {username.length >= 3 && !isValidUsername && (
              <span className="text-xs text-[#FF4444]">3-20 chars, lowercase, numbers, underscores only</span>
            )}
            {isValidUsername && checkingUsername && (
              <span className="text-xs text-text-secondary">Checking...</span>
            )}
            {isValidUsername && !checkingUsername && usernameAvailable === true && (
              <span className="text-xs text-primary flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6L5 8.5L9.5 3" stroke="#C8FF00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Available
              </span>
            )}
            {isValidUsername && !checkingUsername && usernameAvailable === false && (
              <span className="text-xs text-[#FF4444] flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 3L9 9M9 3L3 9" stroke="#FF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Taken
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
