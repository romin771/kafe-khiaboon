import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// Service role client — bypasses RLS for server-side writes
const supabaseAdmin = createAdminClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  const supabase = await createClient()

  // Auth guard
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { photoId } = await req.json()
  if (!photoId) return NextResponse.json({ error: 'Missing photoId' }, { status: 400 })

  // Fetch photo record
  const { data: photo, error: fetchError } = await supabase
    .from('photos')
    .select('image_url')
    .eq('id', photoId)
    .single()

  if (fetchError || !photo) {
    return NextResponse.json({ error: 'Photo not found' }, { status: 404 })
  }

  // Call Claude Vision
  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'url', url: photo.image_url },
          },
          {
            type: 'text',
            text: `This image likely contains a screenshot of a text message conversation written in Farsi (Persian script) or Finglish (Farsi written with Latin letters).

Rules:
1. Extract all visible message text exactly as written (preserve line breaks between messages).
2. Translate each message to English, keeping each message on its own line — do NOT merge messages into one paragraph.
3. If a message is from a different sender, add a blank line between them.
4. Keep the same order as in the image (top to bottom).
5. If there is no text, return empty strings.
6. IMPORTANT: Do NOT include any of the following in extracted or translated output:
   - Message timestamps (e.g. "22:25", "14:30", "9:41 AM")
   - Date separators (e.g. "Today", "Yesterday", "Monday")
   - Sender names or contact names
   - App UI elements (e.g. "delivered", "read", "typing…")
   Only include the actual message content.

Reply ONLY with a JSON object, no extra commentary:
{ "extracted": "line1\\nline2\\nline3", "translated": "line1\\nline2\\nline3" }`,
          },
        ],
      },
    ],
  })

  // Parse response
  const raw = message.content[0].type === 'text' ? message.content[0].text.trim() : ''
  console.log('[analyze-photo] Claude raw response:', raw)

  let extracted = ''
  let translated = ''
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      extracted = parsed.extracted ?? ''
      translated = parsed.translated ?? ''
    }
  } catch {
    translated = raw
  }

  console.log('[analyze-photo] extracted:', extracted)
  console.log('[analyze-photo] translated:', translated)

  // Save to DB
  console.log('[analyze-photo] updating photoId:', photoId)
  const { data: updated, error: updateError } = await supabaseAdmin
    .from('photos')
    .update({ extracted_text: extracted, translated_text: translated })
    .eq('id', photoId)
    .select()

  console.log('[analyze-photo] updateError:', updateError)
  console.log('[analyze-photo] updated rows:', JSON.stringify(updated))

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json({ extracted, translated })
}
