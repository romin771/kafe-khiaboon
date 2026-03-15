import { createClient } from '@/lib/supabase/server'
import PhotoGallery from '@/components/PhotoGallery'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: photos } = await supabase
    .from('photos')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-black">
      <h1 className="text-white text-4xl font-bold tracking-tight px-6 md:px-10 pt-10 pb-8">
        Romin MVP
      </h1>
      <PhotoGallery photos={photos ?? []} />
    </main>
  )
}
