export interface Photo {
  id: string
  title: string | null
  image_url: string
  storage_path: string
  is_published: boolean
  created_at: string
}
