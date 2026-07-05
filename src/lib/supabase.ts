import { createClient } from '@supabase/supabase-js'

// These are public, client-side values by design. The publishable (anon)
// key is safe to ship in the browser; the database is protected by
// row-level security configured in Supabase.
const SUPABASE_URL = 'https://urrcokietyfwmhesjnzq.supabase.co'
const SUPABASE_KEY = 'sb_publishable_lRPq8bhSIc8Yykuz9XrJug_y5rETViP'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
})

// Shape of a row in the public.todos table.
export interface TodoRow {
  id: string
  sync_code: string
  title: string
  completed: boolean
  priority: string
  date: string
  carried_over: boolean
  created_at: number
  position: number
}
