import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import { useToastStore } from '../store/toastStore'
import type { Prediction } from '../types'

export function useShareCard() {
  const [isGenerating, setIsGenerating] = useState(false)
  const shareRef = useRef<HTMLDivElement>(null)
  const addToast = useToastStore((s) => s.addToast)

  const share = async (prediction: Prediction) => {
    setIsGenerating(true)
    try {
      if (!shareRef.current) return

      const canvas = await html2canvas(shareRef.current, {
        width: 1200,
        height: 630,
        backgroundColor: '#0D0D0D',
        scale: 1,
      })

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      )

      if (!blob) throw new Error('Failed to generate image')

      const matchId = prediction.match_id
      const shareUrl = `${window.location.origin}/match/${matchId}#prediction-${prediction.id}`
      const shareText = `I predicted ${prediction.predicted_value} on ${prediction.market}\nCheck my reasoning 👇\n${shareUrl}`

      if (navigator.share && navigator.canShare({ files: [new File([blob], 'prediction.png', { type: 'image/png' })] })) {
        await navigator.share({
          text: shareText,
          files: [new File([blob], 'prediction.png', { type: 'image/png' })],
        })
      } else {
        await navigator.clipboard.writeText(shareUrl)
        addToast('Link copied to clipboard', 'success')
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        addToast('Failed to share', 'error')
      }
    } finally {
      setIsGenerating(false)
    }
  }

  return { share, shareRef, isGenerating }
}
