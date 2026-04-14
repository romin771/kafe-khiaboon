import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const file = form.get('file') as File | null
  const title = (form.get('title') as string | null)?.trim() || null
  const city = (form.get('city') as string | null)?.trim() || null
  const photo_date = (form.get('photo_date') as string | null)?.trim() || null

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

  const ext = file.name.split('.').pop() ?? 'jpg'
  const storagePath = `public/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const bytes = await file.arrayBuffer()
  const { error: uploadError } = await supabaseAdmin.storage
    .from('photos')
    .upload(storagePath, bytes, { contentType: file.type, cacheControl: '3600', upsert: false })

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 })

  const { data: { publicUrl } } = supabaseAdmin.storage.from('photos').getPublicUrl(storagePath)

  const { error: dbError } = await supabaseAdmin.from('photos').insert({
    title,
    city,
    photo_date,
    image_url: publicUrl,
    storage_path: storagePath,
    is_published: false,
  })

  if (dbError) {
    await supabaseAdmin.storage.from('photos').remove([storagePath])
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
