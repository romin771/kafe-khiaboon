'use client'

import { useState, useRef } from 'react'

function today() {
  return new Date().toISOString().split('T')[0]
}

export default function PublicUploadForm() {
  const [file, setFile] = useState<File | null>(null)
  const [city, setCity] = useState('')
  const [title, setTitle] = useState('')
  const [photoDate, setPhotoDate] = useState(today())
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle')
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) return
    setStatus('uploading')

    const form = new FormData()
    form.append('file', file)
    if (city.trim()) form.append('city', city.trim())
    if (title.trim()) form.append('title', title.trim())
    if (photoDate) form.append('photo_date', photoDate)

    const res = await fetch('/api/public-upload', { method: 'POST', body: form })

    if (res.ok) {
      setStatus('done')
      setFile(null); setCity(''); setTitle(''); setPhotoDate(today())
      if (fileInputRef.current) fileInputRef.current.value = ''
    } else {
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <div className="text-center py-6">
        <p className="text-zinc-400 text-sm">Photo submitted — thank you!</p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-3 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          Submit another
        </button>
      </div>
    )
  }

  const inputCls = 'w-full bg-zinc-900 text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-white/20 placeholder:text-zinc-700'

  return (
    <div className="px-6 pb-10 pt-8">
      <p className="text-zinc-600 text-xs uppercase tracking-widest mb-4 text-center">
        Submit a photo
      </p>
      <form onSubmit={handleSubmit} className="max-w-sm mx-auto space-y-2">
        <div className="flex gap-2">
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
            className="bg-zinc-900 text-white rounded-xl px-3 py-3 text-sm outline-none focus:ring-1 focus:ring-white/20 w-40 shrink-0 [color-scheme:dark]"
          />
        </div>
        <input
          type="text"
          placeholder="Short message (optional)"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className={inputCls}
        />
        <div className="flex gap-2">
          <label className="flex-1 cursor-pointer">
            <div className="bg-zinc-900 rounded-xl px-4 py-3 text-sm text-zinc-600 hover:text-zinc-400 transition-colors truncate">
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
            disabled={!file || status === 'uploading'}
            className="flex-none bg-white text-black text-sm font-semibold rounded-xl px-5 py-3 hover:bg-zinc-100 transition-colors disabled:opacity-40"
          >
            {status === 'uploading' ? '…' : 'Send'}
          </button>
        </div>
        {status === 'error' && <p className="text-red-400 text-xs">Upload failed. Please try again.</p>}
      </form>
    </div>
  )
}
