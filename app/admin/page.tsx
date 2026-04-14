'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import UploadForm from '@/components/UploadForm'
import AdminPhotoList from '@/components/AdminPhotoList'
import { Photo } from '@/lib/types'

const PAGE_SIZE = 20

export default function AdminPage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  const fetchPhotos = useCallback(async (pageNum: number) => {
    setLoading(true)
    const from = pageNum * PAGE_SIZE
    const to = from + PAGE_SIZE - 1
    const { data, count } = await supabase
      .from('photos')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)
    setPhotos(data ?? [])
    setTotal(count ?? 0)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchPhotos(page)
  }, [fetchPhotos, page])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const from = page * PAGE_SIZE + 1
  const to = Math.min((page + 1) * PAGE_SIZE, total)

  return (
    <main className="min-h-screen bg-black text-white px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-bold">Admin</h1>
            <a href="/" className="text-gray-500 text-sm hover:text-gray-300 transition-colors mt-1 inline-block">
              ← View gallery
            </a>
          </div>
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-500 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>

        <section className="mb-12">
          <h2 className="text-base font-semibold text-gray-300 uppercase tracking-widest mb-4">
            Upload Photo
          </h2>
          <UploadForm onUploadComplete={() => fetchPhotos(page)} />
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-300 uppercase tracking-widest">
              All Photos
            </h2>
            {total > 0 && (
              <span className="text-xs text-zinc-600">
                {from}–{to} of {total}
              </span>
            )}
          </div>

          {loading ? (
            <p className="text-gray-600">Loading…</p>
          ) : (
            <>
              <AdminPhotoList
                photos={photos}
                onDelete={() => fetchPhotos(page)}
                onPublish={() => fetchPhotos(page)}
              />

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={() => setPage(p => p - 1)}
                    disabled={page === 0}
                    className="px-4 py-2 text-sm rounded-lg bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ← Prev
                  </button>
                  <span className="text-xs text-zinc-600">
                    Page {page + 1} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= totalPages - 1}
                    className="px-4 py-2 text-sm rounded-lg bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}
