'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Photo } from '@/lib/types'
import PhotoCard from './PhotoCard'
import { createClient } from '@/lib/supabase/client'
import PublicUploadForm from './PublicUploadForm'

function getDateKey(dateStr: string) {
  // Returns YYYY-MM-DD in local time
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getTodayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function formatLabel(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return {
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: d.getDate(),
  }
}

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<Photo | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const supabase = createClient()
  const carouselRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const hasScrolledToToday = useRef(false)

  // ── Derive unique date groups from photos ──
  const dateGroups: Array<{ dateKey: string; firstIndex: number }> = []
  for (let i = 0; i < photos.length; i++) {
    const key = getDateKey(photos[i].photo_date ?? photos[i].created_at)
    if (!dateGroups.find(g => g.dateKey === key)) {
      dateGroups.push({ dateKey: key, firstIndex: i })
    }
  }

  // Which date group is currently active
  let activeDateGroup = 0
  for (let i = 0; i < dateGroups.length; i++) {
    if (dateGroups[i].firstIndex <= activeIndex) activeDateGroup = i
  }

  const todayKey = getTodayKey()

  async function selectPhoto(photo: Photo) {
    const { data } = await supabase
      .from('photos')
      .select('*')
      .eq('id', photo.id)
      .single()
    setSelected(data ?? photo)
  }

  const handleScroll = useCallback(() => {
    const carousel = carouselRef.current
    if (!carousel || photos.length === 0) return
    const slideHeight = carousel.clientHeight
    const gap = 16 // 1rem gap between slides
    const index = Math.min(
      Math.round(carousel.scrollTop / (slideHeight + gap)),
      photos.length - 1
    )
    setActiveIndex(index)
  }, [photos.length])

  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel) return
    carousel.addEventListener('scroll', handleScroll, { passive: true })
    return () => carousel.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // On mount: scroll carousel to today's date (or the last available date)
  useEffect(() => {
    if (hasScrolledToToday.current) return
    const todayGroup = dateGroups.find(g => g.dateKey === todayKey)
    const targetIndex = todayGroup ? todayGroup.firstIndex : photos.length - 1
    hasScrolledToToday.current = true
    if (targetIndex <= 0) return
    const timer = setTimeout(() => {
      const carousel = carouselRef.current
      if (!carousel) return
      carousel.scrollTo({ top: targetIndex * (carousel.clientHeight + 16), behavior: 'instant' })
      setActiveIndex(targetIndex)
    }, 80)
    return () => clearTimeout(timer)
  // runs once on mount; dateGroups/todayKey/photos are stable (server props)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function scrollToPhoto(firstIndex: number) {
    const carousel = carouselRef.current
    if (!carousel) return
    const slideHeight = carousel.clientHeight
    const gap = 16
    carousel.scrollTo({ top: firstIndex * (slideHeight + gap), behavior: 'smooth' })
  }

  if (photos.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-zinc-700 text-xs tracking-[0.25em] uppercase">No photos yet</p>
      </div>
    )
  }

  // ── Expanded view ──
  if (selected) {
    return (
      <div className="flex flex-col items-center flex-1 px-6 md:px-10 pb-10 pt-4">
        <div className="w-full flex items-center mb-6">
          <button
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white text-sm transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back
          </button>
        </div>

        <div className="relative w-[70vmin] max-w-md aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-900">
          <Image
            src={selected.image_url}
            alt={selected.title ?? 'Photo'}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 70vw, 448px"
            priority
          />
        </div>

        <div className="w-[70vmin] max-w-md mt-5 space-y-4">
          <div className="flex items-center justify-between">
            {selected.city && (
              <span className="text-white text-base font-semibold">{selected.city}</span>
            )}
            <span className="text-zinc-500 text-sm ml-auto">
              {new Date(selected.photo_date ?? selected.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          {selected.translated_text && (
            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-3">Translation</p>
              <div className="flex">
                <div className="bg-amber-950 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[90%]">
                  <p className="text-amber-100 text-sm leading-relaxed whitespace-pre-line">
                    {selected.translated_text.trim()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {!selected.translated_text && selected.title && (
            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">Message</p>
              <p className="text-white text-sm leading-relaxed">{selected.title}</p>
            </div>
          )}

          {/* Share */}
          {(() => {
            const shareText = encodeURIComponent(
              (selected.translated_text?.trim() ?? selected.title ?? '') +
              (selected.city ? ` — ${selected.city}` : '')
            )
            const shareUrl = encodeURIComponent(
              typeof window !== 'undefined' ? window.location.href : ''
            )
            const rawText = (selected.translated_text?.trim() ?? selected.title ?? '') +
              '\n' + (typeof window !== 'undefined' ? window.location.href : '')

            async function copyForInstagram() {
              await navigator.clipboard.writeText(rawText)
              alert('Copied! Open Instagram and paste in your story or caption.')
            }

            return (
              <div>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-3">Share</p>
                <div className="grid grid-cols-4 gap-2">
                  {/* WhatsApp */}
                  <a
                    href={`https://wa.me/?text=${shareText}%0A${shareUrl}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 rounded-xl py-3 transition-colors"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-green-400">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    <span className="text-[10px] text-zinc-500">WhatsApp</span>
                  </a>

                  {/* Telegram */}
                  <a
                    href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 rounded-xl py-3 transition-colors"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-sky-400">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                    </svg>
                    <span className="text-[10px] text-zinc-500">Telegram</span>
                  </a>

                  {/* Twitter / X */}
                  <a
                    href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 rounded-xl py-3 transition-colors"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-zinc-300">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    <span className="text-[10px] text-zinc-500">Twitter</span>
                  </a>

                  {/* Instagram — copy to clipboard */}
                  <button
                    onClick={copyForInstagram}
                    className="flex flex-col items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 rounded-xl py-3 transition-colors"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-pink-400">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                      <circle cx="12" cy="12" r="4"/>
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                    </svg>
                    <span className="text-[10px] text-zinc-500">Instagram</span>
                  </button>
                </div>
              </div>
            )
          })()}
        </div>
      </div>
    )
  }

  // ── Carousel + Timeline ──
  return (
    <div className="flex flex-col items-center w-full">
      {/* Carousel section — fills the viewport below the navbar */}
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center w-full py-6">
        <div className="flex items-center gap-5">

          {/* ── Timeline ── */}
          <div className="flex items-start gap-2">

            {/* Date labels — compact on mobile, slightly larger on sm+ */}
            <div className="flex flex-col gap-5">
              {dateGroups.map(({ dateKey, firstIndex }, i) => {
                const { month, day } = formatLabel(dateKey)
                const isActive = i === activeDateGroup
                const isToday = dateKey === todayKey
                return (
                  <button
                    key={dateKey}
                    onClick={() => scrollToPhoto(firstIndex)}
                    className="flex flex-col items-end leading-none transition-all duration-300 group"
                  >
                    <span className={`text-[7px] sm:text-[8px] font-medium tracking-widest transition-colors duration-300 ${
                      isActive ? 'text-zinc-400' : 'text-zinc-700 group-hover:text-zinc-500'
                    }`}>
                      {month}
                    </span>
                    <span className={`text-[9px] sm:text-xs font-bold transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-zinc-600 group-hover:text-zinc-400'
                    }`}>
                      {day}
                    </span>
                    {isToday && (
                      <span className={`text-[6px] sm:text-[7px] tracking-wide transition-colors duration-300 ${
                        isActive ? 'text-zinc-400' : 'text-zinc-700'
                      }`}>
                        today
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Vertical line + dots */}
            <div className="relative flex flex-col items-center gap-5">
              {/* Line drawn between first and last dot */}
              {dateGroups.length > 1 && (
                <div className="absolute top-[10px] bottom-[10px] w-px bg-zinc-800 left-1/2 -translate-x-1/2" />
              )}
              {dateGroups.map(({ dateKey, firstIndex }, i) => {
                const isActive = i === activeDateGroup
                return (
                  <button
                    key={dateKey}
                    onClick={() => scrollToPhoto(firstIndex)}
                    className="relative z-10 flex items-center justify-center w-5 h-5"
                    aria-label={`Go to ${dateKey}`}
                  >
                    <div className={`rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-2.5 h-2.5 bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)]'
                        : 'w-1.5 h-1.5 bg-zinc-700 hover:bg-zinc-500'
                    }`} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Carousel ── */}
          <div ref={carouselRef} className="carousel-stack">
            {photos.map((photo, i) => (
              <div
                key={photo.id}
                ref={el => { slideRefs.current[i] = el }}
                className="carousel-stack__slide"
                onClick={() => selectPhoto(photo)}
                style={{ cursor: 'pointer' }}
              >
                <PhotoCard
                  photo={photo}
                  onClick={() => selectPhoto(photo)}
                />
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Submit form — desktop only, aligned with carousel not full-width center */}
      <div className="hidden md:flex justify-center w-full gap-5">
        {/* Spacer matching timeline width so form lines up under the cards */}
        <div className="hidden sm:block flex-none w-14" />
        <div className="w-full" style={{ maxWidth: 'min(320px, 78vw)' }}>
          <PublicUploadForm />
        </div>
      </div>
    </div>
  )
}
