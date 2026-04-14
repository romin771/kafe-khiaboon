import Image from 'next/image'
import { Photo } from '@/lib/types'

interface Props {
  photo: Readonly<Photo>
  onClick: () => void
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
}

export default function PhotoCard({ photo, onClick }: Props) {
  return (
    <button
      className="carousel-stack__card"
      onClick={onClick}
      aria-label={photo.title ?? photo.city ?? 'View photo'}
      style={{ overflow: 'visible' }}
    >
      {/* Image in its own clipping container */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden">
        <Image
          src={photo.image_url}
          alt={photo.title ?? 'Photo'}
          fill
          className="object-contain"
          sizes="(max-width: 640px) 70vw, 30vmin"
          draggable={false}
        />
      </div>

      {/* City + Date below the card (in the 75px slide gap) */}
      <div className="absolute left-0 right-0 bottom-0 translate-y-full flex items-baseline justify-between gap-2 px-1 pt-2.5">
        {photo.city && (
          <span className="text-white text-xs font-semibold truncate">{photo.city}</span>
        )}
        <span className="text-zinc-500 text-xs shrink-0 ml-auto">
          {formatDate(photo.photo_date ?? photo.created_at)}
        </span>
      </div>
    </button>
  )
}
