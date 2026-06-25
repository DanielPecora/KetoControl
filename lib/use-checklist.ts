"use client"

import { useCallback, useEffect, useState } from "react"

// Checklist persistente en localStorage (mapa id -> marcado)
export function useChecklist(storageKey: string) {
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) setChecked(JSON.parse(raw))
    } catch {
      /* ignore */
    }
    setReady(true)
  }, [storageKey])

  const toggle = useCallback(
    (id: string) => {
      setChecked((prev) => {
        const next = { ...prev, [id]: !prev[id] }
        try {
          localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          /* ignore */
        }
        return next
      })
    },
    [storageKey],
  )

  const reset = useCallback(() => {
    setChecked({})
    try {
      localStorage.removeItem(storageKey)
    } catch {
      /* ignore */
    }
  }, [storageKey])

  return { checked, ready, toggle, reset }
}
