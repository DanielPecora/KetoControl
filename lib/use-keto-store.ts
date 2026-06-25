"use client"

import { useCallback, useEffect, useState } from "react"
import {
  type DayRecord,
  type Store,
  emptyDay,
  loadStore,
  saveStore,
} from "./keto-data"

export function useKetoStore(profileId: string) {
  const [store, setStore] = useState<Store>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(false)
    setStore(loadStore(profileId))
    setReady(true)
  }, [profileId])

  const persist = useCallback(
    (next: Store) => {
      setStore(next)
      saveStore(profileId, next)
    },
    [profileId],
  )

  const getDay = useCallback(
    (date: string): DayRecord => store[date] ?? emptyDay(date),
    [store],
  )

  const updateDay = useCallback(
    (date: string, updater: (rec: DayRecord) => DayRecord) => {
      setStore((prev) => {
        const current = prev[date] ?? emptyDay(date)
        const next = { ...prev, [date]: updater(current) }
        saveStore(profileId, next)
        return next
      })
    },
    [profileId],
  )

  return { store, ready, getDay, updateDay, persist }
}
