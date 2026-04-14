import Navbar from '@/components/Navbar'
import PublicUploadForm from '@/components/PublicUploadForm'

export default function SubmitPage() {
  return (
    <main className="min-h-screen bg-black flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <PublicUploadForm />
      </div>
    </main>
  )
}
