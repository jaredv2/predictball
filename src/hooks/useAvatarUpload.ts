import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { clearAvatarCache } from '../lib/avatar'
import { useToastStore } from '../store/toastStore'

const compressImage = (file: File, maxW: number, maxH: number): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      let { width, height } = img
      if (width > height) {
        if (width > maxW) { height = height * maxW / width; width = maxW }
      } else {
        if (height > maxH) { width = width * maxH / height; height = maxH }
      }
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(url)
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error('Canvas failed')),
        'image/jpeg',
        0.85
      )
    }
    img.onerror = () => reject(new Error('Image load failed'))
    img.src = url
  })
}

export function useAvatarUpload(userId: string) {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const addToast = useToastStore((s) => s.addToast)

  const triggerPicker = () => fileInputRef.current?.click()

  const handleFile = async (file: File): Promise<string | null> => {
    setUploadError(null)

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Only JPG, PNG or WebP images allowed')
      return null
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Image must be under 2MB')
      return null
    }

    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    setUploading(true)

    try {
      const compressed = await compressImage(file, 400, 400)
      const path = `${userId}/avatar.jpg`
      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(path, compressed, {
          upsert: true,
          contentType: 'image/jpeg',
          cacheControl: '3600',
        })

      if (uploadErr) throw uploadErr

      const storagePath = `${userId}/avatar.jpg`
      clearAvatarCache(storagePath)

      await supabase.from('profiles')
        .update({ avatar_url: storagePath })
        .eq('id', userId)

      setUploading(false)
      addToast('Profile photo updated', 'success')
      return storagePath
    } catch (err: any) {
      setUploadError(err.message ?? 'Upload failed')
      setPreviewUrl(null)
      setUploading(false)
      return null
    }
  }

  const removeAvatar = async () => {
    setUploading(true)
    try {
      const path = `${userId}/avatar.jpg`
      await supabase.storage.from('avatars').remove([path])
      clearAvatarCache(path)

      const { data: { session } } = await supabase.auth.getSession()
      const googleAvatar = session?.user?.user_metadata?.avatar_url ?? null

      await supabase.from('profiles')
        .update({ avatar_url: googleAvatar })
        .eq('id', userId)

      setPreviewUrl(null)
      addToast('Profile photo removed', 'info')
    } catch (err: any) {
      setUploadError(err.message ?? 'Failed to remove avatar')
    } finally {
      setUploading(false)
    }
  }

  return {
    uploading, uploadError, previewUrl, fileInputRef,
    triggerPicker, handleFile, removeAvatar,
  }
}
