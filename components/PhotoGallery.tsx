'use client'

import { Photo } from '@/lib/types'
import PhotoCard from './PhotoCard'

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  if (photos.length === 0) {
    return (
      <div className="px-6 md:px-10 py-24">
        <p className="text-zinc-700 text-xs tracking-[0.25em] uppercase">
          No photos yet
        </p>
      </div>
    )
  }

  return (
    <div className="carousel-3d">
      {photos.map(photo => (
        <div key={photo.id} className="carousel-3d__slide">
          <PhotoCard photo={photo} />
        </div>
      ))}
    </div>
  )
}
