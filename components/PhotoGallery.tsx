'use client'

import { useRef, useEffect } from 'react'
import { Photo } from '@/lib/types'
import PhotoCard from './PhotoCard'

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Redirect vertical wheel delta to horizontal scroll.
  // Required because most mice/trackpads emit deltaY by default.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    function handleWheel(e: WheelEvent) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return // already horizontal
      e.preventDefault()
      el!.scrollLeft += e.deltaY
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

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
    <div
      ref={scrollRef}
      className="
        flex gap-3 md:gap-4
        px-6 md:px-10
        overflow-x-auto
        snap-x snap-mandatory
        scrollbar-hide
        pb-10
      "
    >
      {photos.map(photo => (
        <PhotoCard key={photo.id} photo={photo} />
      ))}
      {/* Trailing spacer so the last card doesn't sit flush right */}
      <div className="flex-none w-4 md:w-8" aria-hidden />
    </div>
  )
}
