import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import StepDots from '../components/onboarding/StepDots'
import StepWelcome from '../components/onboarding/StepWelcome'
import StepTournaments from '../components/onboarding/StepTournaments'
import StepHowItWorks from '../components/onboarding/StepHowItWorks'
import { useOnboarding } from '../hooks/useOnboarding'

export default function Onboarding() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        navigate('/login', { replace: true })
        return
      }
      setUserId(user.id)
      setAuthLoading(false)
    })
  }, [navigate])

  const {
    step, nextStep, prevStep,
    displayName, setDisplayName,
    username, setUsernameWithCheck,
    usernameAvailable, checkingUsername, isValidUsername, canContinueStep1,
    selectedGroups, toggleGroup, selectAllGroups,
    isSubmitting, error, complete,
  } = useOnboarding(userId || '')

  if (authLoading) {
    return <div className="min-h-screen bg-bg flex items-center justify-center text-text-secondary text-sm">Loading...</div>
  }

  if (!userId) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="text-center mb-8">
          <span className="text-primary font-extrabold text-sm uppercase tracking-widest">PredictBall</span>
        </div>

        <div className="mb-8">
          <StepDots current={step} total={3} />
        </div>

        <div className="w-full max-w-[480px] min-h-[360px]">
          {step === 1 && (
            <StepWelcome
              userId={userId || ''}
              displayName={displayName}
              onDisplayNameChange={setDisplayName}
              username={username}
              onUsernameChange={setUsernameWithCheck}
              usernameAvailable={usernameAvailable}
              checkingUsername={checkingUsername}
              isValidUsername={isValidUsername}
            />
          )}
          {step === 2 && (
            <StepTournaments
              selectedGroups={selectedGroups}
              onToggleGroup={toggleGroup}
              onSkip={selectAllGroups}
            />
          )}
          {step === 3 && <StepHowItWorks />}
        </div>

        {error && (
          <p className="mt-4 text-xs text-[#FF4444] max-w-[480px] text-center">{error}</p>
        )}

        <div className="mt-8 w-full max-w-[480px]">
          {step < 3 ? (
            <button
              onClick={nextStep}
              disabled={step === 1 && !canContinueStep1}
              className="w-full py-3 text-sm font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
            >
              Continue {'\u2192'}
            </button>
          ) : (
            <button
              onClick={complete}
              disabled={isSubmitting}
              className="w-full py-3 text-sm font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Setting up...' : 'Start Predicting \u2192'}
            </button>
          )}

          {step > 1 && (
            <button
              onClick={prevStep}
              className="w-full py-2 mt-2 text-xs text-text-secondary hover:text-primary transition-colors"
            >
              Back
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
