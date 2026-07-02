"use client"

import { useCallback, useEffect, useState } from "react"
import { type ProgressEntry } from "./keto-data"
import { supabase } from "./supabase"

// Evolución física en Supabase (tabla "progress"), con estado local optimista.
export function useProgress(userId: string | null) {
  const [entries, setEntries] = useState<ProgressEntry[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setEntries([])
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("progress")
      .select("entry")
      .then(({ data }) => {
        if (!active) return
        setEntries(data ? data.map((r) => (r as { entry: ProgressEntry }).entry) : [])
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId])

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))

  const addEntry = useCallback(
    (entry: ProgressEntry) => {
      setEntries((prev) => [...prev, entry])
      if (userId) {
        supabase
          .from("progress")
          .insert({ id: entry.id, user_id: userId, entry })
          .then(({ error }) => {
            if (error) console.error("guardar evolución:", error.message)
          })
      }
    },
    [userId],
  )

  // Inserta o actualiza (por id): una entrada por semana, editable sin duplicar.
  const upsertEntry = useCallback(
    (entry: ProgressEntry) => {
      setEntries((prev) =>
        prev.some((e) => e.id === entry.id)
          ? prev.map((e) => (e.id === entry.id ? entry : e))
          : [...prev, entry],
      )
      if (userId) {
        supabase
          .from("progress")
          .upsert({ id: entry.id, user_id: userId, entry }, { onConflict: "user_id,id" })
          .then(({ error }) => {
            if (error) console.error("guardar evolución:", error.message)
          })
      }
    },
    [userId],
  )

  const removeEntry = useCallback(
    (id: string) => {
      setEntries((prev) => prev.filter((e) => e.id !== id))
      if (userId) {
        supabase
          .from("progress")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) console.error("borrar evolución:", error.message)
          })
      }
    },
    [userId],
  )

  return { entries: sorted, ready, addEntry, upsertEntry, removeEntry }
}
