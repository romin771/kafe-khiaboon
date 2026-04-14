export interface Photo {
  id: string
  title: string | null
  city: string | null
  image_url: string
  storage_path: string
  is_published: boolean
  created_at: string
  photo_date: string | null
  extracted_text: string | null
  translated_text: string | null
}
