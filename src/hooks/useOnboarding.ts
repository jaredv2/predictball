import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useToastStore } from '../store/toastStore'

export function useOnboarding(userId: string) {
  const navigate = useNavigate()
  const addToast = useToastStore((s) => s.addToast)
  const [step, setStep] = useState(1)
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const checkUsername = useCallback((value: string) => {
    const v = value.toLowerCase().replace(/[^a-z0-9_]/g, '')
    if (v.length < 3) {
      setUsernameAvailable(null)
      return
    }
    if (checkTimer.current) clearTimeout(checkTimer.current)
    setCheckingUsername(true)
    checkTimer.current = setTimeout(async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', v)
        .neq('id', userId)
        .maybeSingle()
      setUsernameAvailable(!data)
      setCheckingUsername(false)
    }, 400)
  }, [userId])

  const isValidUsername = /^[a-z0-9_]{3,20}$/.test(username)
  const canContinueStep1 = isValidUsername && usernameAvailable === true
  const canContinueStep2 = true // groups are optional

  const nextStep = () => {
    if (step === 1 && !canContinueStep1) return
    setStep((s) => Math.min(s + 1, 3))
  }

  const prevStep = () => setStep((s) => Math.max(s - 1, 1))

  const setUsernameWithCheck = (value: string) => {
    const clean = value.toLowerCase().replace(/[^a-z0-9_]/g, '')
    if (clean.length <= 20) {
      setUsername(clean)
      checkUsername(clean)
    }
  }

  const toggleGroup = (letter: string) => {
    setSelectedGroups((prev) =>
      prev.includes(letter) ? prev.filter((g) => g !== letter) : [...prev, letter]
    )
  }

  const selectAllGroups = () => {
    const all = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
    setSelectedGroups(all)
    setStep(3)
  }

  const complete = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const updates: Record<string, any> = {
        username,
        onboarding_complete: true,
        preferences: { wc_groups: selectedGroups },
      }
      if (displayName.trim()) updates.display_name = displayName.trim()
      if (avatarUrl) updates.avatar_url = avatarUrl

      const { error: profileErr } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
      if (profileErr) throw profileErr

      addToast('Welcome to PredictBall!', 'success')
      navigate('/feed')
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    step, nextStep, prevStep,
    displayName, setDisplayName,
    username, setUsernameWithCheck,
    usernameAvailable, checkingUsername, isValidUsername, canContinueStep1,
    selectedGroups, toggleGroup, selectAllGroups, canContinueStep2,
    avatarUrl, setAvatarUrl,
    isSubmitting, error, complete,
  }
}
