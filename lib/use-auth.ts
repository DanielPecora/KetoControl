"use client"

import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { supabase } from "./supabase"

// nombre -> email interno (el usuario solo ve "nombre + PIN")
function slug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "user"
  )
}

function emailFor(name: string): string {
  return `${slug(name)}@keto.local`
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function signIn(name: string, pin: string): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.signInWithPassword({ email: emailFor(name), password: pin })
    if (!error) return { error: null }
    if (error.message.toLowerCase().includes("invalid")) {
      return { error: "Nombre o PIN incorrectos." }
    }
    return { error: error.message }
  }

  async function signUp(name: string, pin: string): Promise<{ error: string | null }> {
    const { data, error } = await supabase.auth.signUp({
      email: emailFor(name),
      password: pin,
      options: { data: { display_name: name.trim() } },
    })
    if (error) {
      if (error.message.toLowerCase().includes("already")) {
        return { error: "Ese nombre ya existe. Probá “Entrar”." }
      }
      return { error: error.message }
    }
    // con confirmación de email desactivada ya hay sesión; si no, intentamos entrar
    if (!data.session) {
      return signIn(name, pin)
    }
    return { error: null }
  }

  async function signOut(): Promise<void> {
    await supabase.auth.signOut()
  }

  const displayName = (user?.user_metadata?.display_name as string | undefined) ?? "Vos"

  return { user, ready, displayName, signIn, signUp, signOut }
}
