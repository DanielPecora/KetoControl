"use client"

import { useCallback, useEffect, useState } from "react"
import { type ProgressEntry, loadProgress, saveProgress } from "./keto-data"

export function useProgress(profileId: string) {
  const [entries, setEntries] = useState<ProgressEntry[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(false)
    setEntries(loadProgress(profileId))
    setReady(true)
  }, [profileId])

  // ordenadas por fecha ascendente (para gráficos / diferencias)
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))

  const addEntry = useCallback(
    (entry: ProgressEntry) => {
      setEntries((prev) => {
        const next = [...prev, entry]
        saveProgress(profileId, next)
        return next
      })
    },
    [profileId],
  )

  const removeEntry = useCallback(
    (id: string) => {
      setEntries((prev) => {
        const next = prev.filter((e) => e.id !== id)
        saveProgress(profileId, next)
        return next
      })
    },
    [profileId],
  )

  return { entries: sorted, ready, addEntry, removeEntry }
}
