import "server-only"

import { createClient } from "@supabase/supabase-js"

export function getSupabase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) throw new Error("Supabase ist nicht konfiguriert.")
  return createClient(url, key, { auth: { persistSession: false } })
}
