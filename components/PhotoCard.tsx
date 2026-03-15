import Image from 'next/image'
import { Photo } from '@/lib/types'

interface Props {
  photo: Photo
}

export default function PhotoCard({ photo }: Readonly<Props>) {
  return (
    <div
      className="
        relative flex-none snap-start
        w-[78vw] max-w-[320px] md:w-72 lg:w-80
        aspect-[3/4]
        rounded-2xl overflow-hidden
        bg-zinc-900
        select-none
      "
    >
      <Image
        src={photo.image_url}
        alt={photo.title ?? 'Photo'}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 78vw, (max-width: 1024px) 288px, 320px"
        draggable={false}
      />
      {photo.title && (
        <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-14 bg-gradient-to-t from-black/75 to-transparent">
          <p className="text-white text-sm font-medium leading-snug">
            {photo.title}
          </p>
        </div>
      )}
    </div>
  )
}
