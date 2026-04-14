'use client'

import { useState } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Photo } from '@/lib/types'

interface Props {
  photos: Photo[]
  onDelete: () => void
  onPublish: () => void
}

export default function AdminPhotoList({ photos, onDelete, onPublish }: Props) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [publishing, setPublishing] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState<string | null>(null)
  const [clearing, setClearing] = useState<string | null>(null)
  const [preview, setPreview] = useState<Photo | null>(null)
  const supabase = createClient()

  async function handleDelete(photo: Photo) {
    if (!confirm(`Delete "${photo.title ?? photo.city ?? 'this photo'}"?`)) return
    setDeleting(photo.id)
    await supabase.storage.from('photos').remove([photo.storage_path])
    await supabase.from('photos').delete().eq('id', photo.id)
    setDeleting(null)
    if (preview?.id === photo.id) setPreview(null)
    onDelete()
  }

  async function handlePublish(photo: Photo) {
    setPublishing(photo.id)
    await fetch('/api/publish-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoId: photo.id }),
    })
    setPublishing(null)
    if (preview?.id === photo.id) setPreview({ ...photo, is_published: true })
    onPublish()
  }

  async function handleClearTranslation(photo: Photo) {
    setClearing(photo.id)
    await fetch('/api/clear-translation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoId: photo.id }),
    })
    setClearing(null)
    if (preview?.id === photo.id) setPreview({ ...photo, extracted_text: null, translated_text: null })
    onPublish()
  }

  async function handleAnalyze(photo: Photo) {
    setAnalyzing(photo.id)
    const res = await fetch('/api/analyze-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoId: photo.id }),
    })
    if (res.ok) {
      const { extracted, translated } = await res.json()
      if (preview?.id === photo.id) {
        setPreview({ ...photo, extracted_text: extracted, translated_text: translated })
      }
      onPublish() // refresh list
    }
    setAnalyzing(null)
  }

  const pending = photos.filter(p => !p.is_published)
  const published = photos.filter(p => p.is_published)

  function PhotoRow({ photo }: { photo: Photo }) {
    return (
      <div
        className="flex items-center gap-4 bg-gray-900 rounded-xl p-3 cursor-pointer hover:bg-zinc-800 transition-colors"
        onClick={() => setPreview(photo)}
      >
        <div className="relative w-14 h-14 flex-none rounded-lg overflow-hidden bg-gray-800">
          <Image src={photo.image_url} alt={photo.title ?? 'Photo'} fill className="object-cover" sizes="56px" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">
            {photo.city && <span className="text-zinc-400">{photo.city} · </span>}
            {photo.title ?? <span className="text-gray-600">Untitled</span>}
          </p>
          <p className="text-gray-600 text-xs mt-0.5">
            {new Date(photo.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-none" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => handleAnalyze(photo)}
            disabled={analyzing === photo.id}
            className={`text-sm transition-colors disabled:opacity-40 ${
              photo.translated_text
                ? 'text-emerald-400 hover:text-emerald-300'
                : 'text-yellow-400 hover:text-yellow-300'
            }`}
          >
            {analyzing === photo.id ? 'Translating…' : photo.translated_text ? 'Translated' : 'Translate'}
          </button>
          {!photo.is_published && (
            <button
              onClick={() => handlePublish(photo)}
              disabled={publishing === photo.id}
              className="text-sm text-emerald-500 hover:text-emerald-400 transition-colors disabled:opacity-40"
            >
              {publishing === photo.id ? 'Publishing…' : 'Publish'}
            </button>
          )}
          <button
            onClick={() => handleDelete(photo)}
            disabled={deleting === photo.id}
            className="text-sm text-gray-600 hover:text-red-400 transition-colors disabled:opacity-40"
          >
            {deleting === photo.id ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    )
  }

  if (photos.length === 0) {
    return <p className="text-gray-600 text-sm">No photos yet.</p>
  }

  return (
    <>
      {/* ── Preview Modal ── */}
      {preview && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-start overflow-y-auto py-10 px-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="w-full max-w-sm bg-zinc-900 rounded-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative w-full aspect-[3/4]">
              <Image src={preview.image_url} alt={preview.title ?? 'Photo'} fill className="object-cover" sizes="448px" priority />
            </div>
            <div className="p-5 space-y-4">
              {/* Meta */}
              <div className="flex items-center justify-between">
                {preview.city && <span className="text-white font-semibold">{preview.city}</span>}
                <span className="text-zinc-500 text-sm ml-auto">
                  {new Date(preview.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              {preview.title && <p className="text-zinc-300 text-sm">{preview.title}</p>}

              {/* Translation */}
              {preview.translated_text && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-zinc-500 text-xs uppercase tracking-widest">Translation</p>
                    <button
                      onClick={() => handleClearTranslation(preview)}
                      disabled={clearing === preview.id}
                      className="text-xs text-red-500 hover:text-red-400 transition-colors disabled:opacity-40"
                    >
                      {clearing === preview.id ? 'Removing…' : 'Remove'}
                    </button>
                  </div>
                  <div className="bg-amber-950 rounded-2xl rounded-tl-sm px-4 py-3">
                    <p className="text-amber-100 text-sm leading-relaxed whitespace-pre-line">{preview.translated_text.trim()}</p>
                  </div>
                </div>
              )}
              {preview.extracted_text && (
                <div>
                  <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">Original</p>
                  <p className="text-zinc-400 text-sm leading-relaxed">{preview.extracted_text}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => handleAnalyze(preview)}
                  disabled={analyzing === preview.id}
                  className={`flex-1 text-sm font-medium rounded-xl py-3 transition-colors disabled:opacity-40 ${
                    preview.translated_text
                      ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                      : 'bg-yellow-400 hover:bg-yellow-300 text-black'
                  }`}
                >
                  {analyzing === preview.id ? 'Translating…' : preview.translated_text ? 'Translated' : 'Translate'}
                </button>
                {!preview.is_published && (
                  <button
                    onClick={() => handlePublish(preview)}
                    disabled={publishing === preview.id}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-xl py-3 transition-colors disabled:opacity-40"
                  >
                    {publishing === preview.id ? 'Publishing…' : 'Publish'}
                  </button>
                )}
                <button
                  onClick={() => handleDelete(preview)}
                  disabled={deleting === preview.id}
                  className="flex-1 bg-zinc-800 hover:bg-red-900 text-red-400 text-sm font-medium rounded-xl py-3 transition-colors disabled:opacity-40"
                >
                  {deleting === preview.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>

              <button
                onClick={() => setPreview(null)}
                className="w-full text-zinc-600 hover:text-zinc-400 text-sm py-2 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── List ── */}
      <div className="space-y-6">
        {pending.length > 0 && (
          <div>
            <p className="text-xs text-amber-500 uppercase tracking-widest mb-3">
              Pending Submissions ({pending.length})
            </p>
            <div className="space-y-2">
              {pending.map(photo => <PhotoRow key={photo.id} photo={photo} />)}
            </div>
          </div>
        )}
        {published.length > 0 && (
          <div>
            {pending.length > 0 && (
              <p className="text-xs text-zinc-600 uppercase tracking-widest mb-3">Published</p>
            )}
            <div className="space-y-2">
              {published.map(photo => <PhotoRow key={photo.id} photo={photo} />)}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
