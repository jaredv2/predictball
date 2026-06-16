import { useState } from 'react'
import { useSubmitPrediction, useExistingPredictions } from '../hooks/useMakePrediction'
import type { Market, Match } from '../types'

const markets: { value: Market; label: string }[] = [
  { value: 'WINNER', label: 'Match Winner' },
  { value: 'SCORELINE', label: 'Exact Scoreline' },
  { value: 'FIRST_SCORER', label: 'First Scorer' },
]

const tagOptions = ['TACTICAL', 'FORM', 'STATS', 'INJURY', 'GUT', 'H2H']

export default function MakePredictionForm({ matchId, match }: { matchId: string; match?: Match }) {
  const [step, setStep] = useState(1)
  const [market, setMarket] = useState<Market | null>(null)
  const [value, setValue] = useState('')
  const [reasoning, setReasoning] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const submitMutation = useSubmitPrediction()
  const { data: existingMarkets } = useExistingPredictions(matchId)

  const charCount = reasoning.length

  const canProceed = (s: number) => {
    switch (s) {
      case 1: return market !== null
      case 2: return value.trim().length > 0
      case 3: return true
      case 4: return true
      default: return true
    }
  }

  const handleSubmit = () => {
    if (!market || !value.trim()) return
    if (reasoning.trim() && charCount < 10) return

    submitMutation.mutate({
      match_id: matchId,
      market,
      predicted_value: value,
      reasoning,
      tags,
    }, {
      onSuccess: () => {
        setStep(1)
        setMarket(null)
        setValue('')
        setReasoning('')
        setTags([])
      },
    })
  }

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const usedMarkets = new Set(existingMarkets || [])

  return (
    <div className="border border-border bg-surface p-4">
      <div className="flex items-center gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((s) => (
          <div
            key={s}
            className={`w-6 h-6 flex items-center justify-center text-[10px] font-bold border ${
              s === step ? 'border-primary text-primary' :
              s < step ? 'border-primary bg-primary text-bg' :
              'border-border text-text-secondary'
            }`}
          >
            {s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3">Pick your market</h3>
          <div className="grid grid-cols-2 gap-2">
            {markets.map((m) => {
              const alreadyUsed = usedMarkets.has(m.value)
              return (
                <button
                  key={m.value}
                  onClick={() => { if (!alreadyUsed) { setMarket(m.value); setValue('') } }}
                  disabled={alreadyUsed}
                  className={`p-3 text-xs font-semibold border text-left transition-colors min-h-[44px] flex items-center ${
                    alreadyUsed
                      ? 'border-[#333] text-[#444] bg-surface cursor-not-allowed'
                      : market === m.value
                        ? 'border-primary text-primary'
                        : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                  }`}
                >
                  {m.label}
                  {alreadyUsed && <span className="block text-[10px] text-[#555] mt-0.5">Already predicted</span>}
                </button>
              )
            })}
          </div>
          <button
            onClick={() => canProceed(1) && setStep(2)}
            disabled={!canProceed(1)}
            className="mt-4 w-full py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {step === 2 && market && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3">Enter your prediction</h3>

          {market === 'WINNER' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {match ? (
                <>
                  <button
                    onClick={() => setValue('home_win')}
                    className={`p-3 text-xs font-semibold border transition-colors min-h-[44px] flex items-center justify-center text-center truncate ${
                      value === 'home_win'
                        ? 'border-primary text-primary'
                        : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                    }`}
                  >
                    {match.home_team}
                  </button>
                  <button
                    onClick={() => setValue('draw')}
                    className={`p-3 text-xs font-semibold border transition-colors min-h-[44px] flex items-center justify-center ${
                      value === 'draw'
                        ? 'border-primary text-primary'
                        : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                    }`}
                  >
                    Draw
                  </button>
                  <button
                    onClick={() => setValue('away_win')}
                    className={`p-3 text-xs font-semibold border transition-colors col-span-2 sm:col-span-1 min-h-[44px] flex items-center justify-center text-center truncate ${
                      value === 'away_win'
                        ? 'border-primary text-primary'
                        : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                    }`}
                  >
                    {match.away_team}
                  </button>
                </>
              ) : (
                <>
                  {['home_win', 'draw', 'away_win'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setValue(opt)}
                      className={`p-3 text-xs font-semibold border transition-colors ${
                        value === opt
                          ? 'border-primary text-primary'
                          : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                      }`}
                    >
                      {opt === 'home_win' ? 'Home Win' : opt === 'away_win' ? 'Away Win' : 'Draw'}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}

          {market === 'SCORELINE' && (
            <div className="flex justify-center">
              <div className="flex items-end gap-3">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider truncate max-w-[80px]">
                    {match?.home_team || 'Home'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={value.split('-')[0] || ''}
                    onChange={(e) => {
                      const away = value.split('-')[1] || ''
                      setValue(`${e.target.value}-${away}`)
                    }}
                    className="w-20 bg-bg border border-border text-text-primary text-lg font-bold p-2 text-center outline-none focus:border-primary"
                    placeholder="0"
                  />
                </div>
                <span className="text-text-secondary font-bold pb-2">-</span>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider truncate max-w-[80px]">
                    {match?.away_team || 'Away'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={value.split('-')[1] || ''}
                    onChange={(e) => {
                    const home = value.split('-')[0] || ''
                    setValue(`${home}-${e.target.value}`)
                  }}
                  className="w-20 bg-bg border border-border text-text-primary text-lg font-bold p-2 text-center outline-none focus:border-primary"
                  placeholder="0"
                />
              </div>
              </div>
            </div>
          )}

          {market === 'FIRST_SCORER' && (
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Player full name..."
              className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary placeholder:text-text-secondary/50"
            />
          )}

          {market === 'TOURNAMENT_WINNER' && (
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Country or club name..."
              className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary placeholder:text-text-secondary/50"
            />
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep(1)} className="flex-1 py-2 text-xs font-bold uppercase tracking-wider border border-border text-text-secondary hover:border-primary transition-colors min-h-[44px] flex items-center justify-center">
              Back
            </button>
            <button
              onClick={() => canProceed(2) && setStep(3)}
              disabled={!canProceed(2)}
              className="flex-1 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 disabled:cursor-not-allowed min-h-[44px] flex items-center justify-center"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3">Write your reasoning</h3>
          <textarea
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            maxLength={500}
            rows={5}
            placeholder="Optional: explain your prediction (min 10 chars if provided)"
            className="w-full bg-bg border border-border text-text-primary text-sm p-2.5 outline-none focus:border-primary resize-vertical placeholder:text-text-secondary/50"
          />
          <div className="flex items-center justify-between mt-1">
            <div className={`text-xs font-medium ${!reasoning.trim() ? 'text-text-secondary' : charCount >= 10 ? 'text-primary' : 'text-[#FF4444]'}`}>
              {reasoning.trim()
                ? charCount >= 10 ? `${charCount}/500` : `${charCount}/10 min`
                : 'Optional'}
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep(2)} className="flex-1 py-2 text-xs font-bold uppercase tracking-wider border border-border text-text-secondary hover:border-primary transition-colors">
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="flex-1 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3">Tag your prediction (optional)</h3>
          <div className="flex flex-wrap gap-2">
            {tagOptions.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-2 text-xs font-semibold border transition-colors min-h-[36px] flex items-center ${
                  tags.includes(tag)
                    ? 'border-primary bg-primary text-bg'
                    : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          {tags.length === 0 && (
            <p className="text-[10px] text-text-secondary mt-2">Skip if you don't want tags</p>
          )}
          <div className="flex gap-2 mt-4">
            <button onClick={() => setStep(3)} className="flex-1 py-2 text-xs font-bold uppercase tracking-wider border border-border text-text-secondary hover:border-primary transition-colors">
              Back
            </button>
            <button
              onClick={() => setStep(5)}
              className="flex-1 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 5 && market && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3">Confirm & Submit</h3>

          <div className="border border-border bg-bg p-3 mb-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Market</span>
              <span className="font-semibold">{market}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Prediction</span>
              <span className="font-semibold text-primary">{value}</span>
            </div>
            {tags.length > 0 && (
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">Tags</span>
                <span className="font-semibold">{tags.join(', ')}</span>
              </div>
            )}
            {reasoning.trim() && (
              <div className="text-xs">
                <span className="text-text-secondary">Reasoning</span>
                <p className="text-text-primary mt-1">{reasoning.slice(0, 100)}{reasoning.length > 100 ? '...' : ''}</p>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={() => setStep(4)} className="flex-1 py-2 text-xs font-bold uppercase tracking-wider border border-border text-text-secondary hover:border-primary transition-colors">
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitMutation.isPending}
              className="flex-1 py-2 text-xs font-bold uppercase tracking-wider bg-primary text-bg disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Prediction'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
