import { createClient } from '@/lib/supabase/server'
import PhotoGallery from '@/components/PhotoGallery'
import Navbar from '@/components/Navbar'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: photos } = await supabase
    .from('photos')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: true })

  return (
    <main className="min-h-screen bg-black flex flex-col relative">
      <Navbar />

      <PhotoGallery photos={photos ?? []} />
    </main>
  )
}
