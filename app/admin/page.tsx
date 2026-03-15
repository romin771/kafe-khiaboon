'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import UploadForm from '@/components/UploadForm'
import AdminPhotoList from '@/components/AdminPhotoList'
import { Photo } from '@/lib/types'

export default function AdminPage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  const fetchPhotos = useCallback(async () => {
    const { data } = await supabase
      .from('photos')
      .select('*')
      .order('created_at', { ascending: false })
    setPhotos(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchPhotos()
  }, [fetchPhotos])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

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
          <UploadForm onUploadComplete={fetchPhotos} />
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-300 uppercase tracking-widest mb-4">
            All Photos
          </h2>
          {loading ? (
            <p className="text-gray-600">Loading…</p>
          ) : (
            <AdminPhotoList photos={photos} onDelete={fetchPhotos} />
          )}
        </section>
      </div>
    </main>
  )
}
