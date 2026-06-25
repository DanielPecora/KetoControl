"use client"

import { useCallback, useEffect, useState } from "react"
import { supabase } from "./supabase"

// Checklist en Supabase (tabla "checklists", una fila por usuario+key), cargada bajo demanda.
export function useChecklist(userId: string | null, key: string) {
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setChecked({})
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("checklists")
      .select("data")
      .eq("key", key)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return
        setChecked((data?.data as Record<string, boolean>) ?? {})
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId, key])

  const save = useCallback(
    (next: Record<string, boolean>) => {
      if (userId) {
        supabase
          .from("checklists")
          .upsert({ user_id: userId, key, data: next })
          .then(({ error }) => {
            if (error) console.error("guardar checklist:", error.message)
          })
      }
    },
    [userId, key],
  )

  const toggle = useCallback(
    (id: string) => {
      setChecked((prev) => {
        const next = { ...prev, [id]: !prev[id] }
        save(next)
        return next
      })
    },
    [save],
  )

  const reset = useCallback(() => {
    setChecked({})
    save({})
  }, [save])

  return { checked, ready, toggle, reset }
}
