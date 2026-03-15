'use client'

import { useState } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Photo } from '@/lib/types'

interface Props {
  photos: Photo[]
  onDelete: () => void
}

export default function AdminPhotoList({ photos, onDelete }: Props) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const supabase = createClient()

  async function handleDelete(photo: Photo) {
    if (!confirm(`Delete "${photo.title ?? 'this photo'}"?`)) return
    setDeleting(photo.id)

    await supabase.storage.from('photos').remove([photo.storage_path])
    await supabase.from('photos').delete().eq('id', photo.id)

    setDeleting(null)
    onDelete()
  }

  if (photos.length === 0) {
    return <p className="text-gray-600 text-sm">No photos uploaded yet.</p>
  }

  return (
    <div className="space-y-2">
      {photos.map(photo => (
        <div
          key={photo.id}
          className="flex items-center gap-4 bg-gray-900 rounded-xl p-3"
        >
          <div className="relative w-14 h-14 flex-none rounded-lg overflow-hidden bg-gray-800">
            <Image
              src={photo.image_url}
              alt={photo.title ?? 'Photo'}
              fill
              className="object-cover"
              sizes="56px"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">
              {photo.title ?? <span className="text-gray-600">Untitled</span>}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">
              {new Date(photo.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
          <button
            onClick={() => handleDelete(photo)}
            disabled={deleting === photo.id}
            className="flex-none text-sm text-gray-600 hover:text-red-400 transition-colors disabled:opacity-40"
          >
            {deleting === photo.id ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      ))}
    </div>
  )
}
