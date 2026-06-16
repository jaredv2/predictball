import { useState, useEffect } from 'react'
import { useAvatarUpload } from '../hooks/useAvatarUpload'
import { getAvatarSignedUrl } from '../lib/avatar'

export default function AvatarUploader({
  userId,
  currentUrl,
  username,
  size = 'md',
  onUploaded,
}: {
  userId: string
  currentUrl: string | null
  username: string
  size?: 'md' | 'lg'
  onUploaded?: (url: string) => void
}) {
  const {
    uploading, uploadError, previewUrl,
    fileInputRef, triggerPicker, handleFile, removeAvatar,
  } = useAvatarUpload(userId)

  const [isDragOver, setIsDragOver] = useState(false)
  const [displayUrl, setDisplayUrl] = useState<string | null>(null)

  useEffect(() => {
    if (previewUrl) {
      setDisplayUrl(previewUrl)
      return
    }
    if (!currentUrl) {
      setDisplayUrl(null)
      return
    }
    if (currentUrl.startsWith('http')) {
      setDisplayUrl(currentUrl)
      return
    }
    let cancelled = false
    getAvatarSignedUrl(currentUrl).then((url) => {
      if (!cancelled) setDisplayUrl(url)
    })
    return () => { cancelled = true }
  }, [previewUrl, currentUrl])
  const sizeClass = size === 'lg' ? 'w-32 h-32' : 'w-24 h-24'

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await handleFile(file)
    if (url) onUploaded?.(url)
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      const url = handleFile(file)
      url.then((u) => u && onUploaded?.(u))
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={onFileChange}
      />

      <div
        className={`relative ${sizeClass} rounded-full cursor-pointer border-2 transition-all duration-200 ${
          isDragOver ? 'border-primary' : 'border-[#333]'
        }`}
        onClick={triggerPicker}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        {displayUrl ? (
          <img
            src={displayUrl}
            alt={username}
            className={`${sizeClass} rounded-full object-cover transition-opacity ${
              uploading ? 'opacity-50' : 'opacity-100'
            }`}
          />
        ) : (
          <div className={`${sizeClass} rounded-full bg-primary flex items-center justify-center text-bg font-bold ${
            size === 'lg' ? 'text-3xl' : 'text-xl'
          }`}>
            {username.slice(0, 2).toUpperCase()}
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 rounded-full flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {isDragOver && (
          <div className="absolute inset-0 rounded-full bg-bg/80 flex items-center justify-center">
            <span className="text-primary text-xs font-bold">Drop</span>
          </div>
        )}

        {!uploading && (
          <div className="absolute bottom-0 right-0 w-7 h-7 bg-primary rounded-full flex items-center justify-center">
            <span className="text-bg text-sm">{'\uD83D\uDCF7'}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-2 w-full">
        <button
          onClick={triggerPicker}
          disabled={uploading}
          className="w-full py-2 px-4 border border-[#333] bg-surface text-[#888] text-sm hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150"
        >
          {uploading ? 'Uploading...' : '\uD83D\uDCF7  Change photo'}
        </button>

        {currentUrl && !previewUrl && (
          <button
            onClick={removeAvatar}
            disabled={uploading}
            className="text-xs text-[#555] hover:text-[#FF4444] transition-colors disabled:opacity-50"
          >
            Remove photo
          </button>
        )}
      </div>

      <p className="text-xs text-[#444]">JPG, PNG or WebP &middot; Max 2MB</p>

      {uploadError && (
        <p className="text-xs text-[#FF4444]">{uploadError}</p>
      )}
    </div>
  )
}
