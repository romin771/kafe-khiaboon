'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  onUploadComplete: () => void
}

function today() {
  return new Date().toISOString().split('T')[0]
}

export default function UploadForm({ onUploadComplete }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [city, setCity] = useState('')
  const [photoDate, setPhotoDate] = useState(today())
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    setError(null)

    const ext = file.name.split('.').pop() ?? 'jpg'
    const storagePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('photos')
      .upload(storagePath, file, { cacheControl: '3600', upsert: false })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('photos').getPublicUrl(storagePath)

    const { error: dbError } = await supabase.from('photos').insert({
      title: title.trim() || null,
      city: city.trim() || null,
      photo_date: photoDate || null,
      image_url: publicUrl,
      storage_path: storagePath,
      is_published: true,
    })

    if (dbError) {
      await supabase.storage.from('photos').remove([storagePath])
      setError(dbError.message)
      setUploading(false)
      return
    }

    setFile(null)
    setTitle('')
    setCity('')
    setPhotoDate(today())
    if (fileInputRef.current) fileInputRef.current.value = ''
    setUploading(false)
    onUploadComplete()
  }

  const inputCls = 'w-full bg-gray-900 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-white/20 placeholder:text-gray-600 text-sm'

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="City (optional)"
          value={city}
          onChange={e => setCity(e.target.value)}
          className={inputCls + ' flex-1'}
        />
        <input
          type="date"
          value={photoDate}
          onChange={e => setPhotoDate(e.target.value)}
          className="bg-gray-900 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-white/20 text-sm w-44 shrink-0 [color-scheme:dark]"
        />
      </div>
      <input
        type="text"
        placeholder="Title / short message (optional)"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className={inputCls}
      />
      <div className="flex items-center gap-3">
        <label className="flex-1 cursor-pointer">
          <div className="bg-gray-900 rounded-xl px-4 py-3 text-sm truncate text-gray-400 hover:text-white transition-colors">
            {file ? file.name : 'Choose image…'}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button
          type="submit"
          disabled={!file || uploading}
          className="flex-none bg-white text-black text-sm font-semibold rounded-xl px-5 py-3 hover:bg-gray-100 transition-colors disabled:opacity-40"
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
    </form>
  )
}
