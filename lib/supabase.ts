import { createClient } from "@supabase/supabase-js"

// La anon key es pública (protegida por RLS). Se puede usar en el cliente sin riesgo.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://umbzfzbusjdtffhxjdon.supabase.co"
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVtYnpmemJ1c2pkdGZmaHhqZG9uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0MTI0MTksImV4cCI6MjA5Nzk4ODQxOX0.5XyW9lMdQYqSTToG3Iv_MfMKBFb3fwWg9I7-VsHXE6U"

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: "keto-supabase-auth",
  },
})
