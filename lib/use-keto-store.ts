"use client"

import { useCallback, useEffect, useState } from "react"
import { type DayRecord, type Store, emptyDay } from "./keto-data"
import { supabase } from "./supabase"

// Registro diario en Supabase (tabla "days"), con estado local optimista.
export function useKetoStore(userId: string | null) {
  const [store, setStore] = useState<Store>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setStore({})
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("days")
      .select("date, record")
      .then(({ data }) => {
        if (!active) return
        const s: Store = {}
        if (data) for (const row of data) s[(row as { date: string }).date] = (row as { record: DayRecord }).record
        setStore(s)
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId])

  const getDay = useCallback((date: string): DayRecord => store[date] ?? emptyDay(date), [store])

  const updateDay = useCallback(
    (date: string, updater: (rec: DayRecord) => DayRecord) => {
      setStore((prev) => {
        const current = prev[date] ?? emptyDay(date)
        const record = updater(current)
        const next = { ...prev, [date]: record }
        if (userId) {
          supabase
            .from("days")
            .upsert({ user_id: userId, date, record })
            .then(({ error }) => {
              if (error) console.error("guardar día:", error.message)
            })
        }
        return next
      })
    },
    [userId],
  )

  // usado por importación de historial (.xlsx)
  const persist = useCallback(
    (next: Store) => {
      setStore(next)
      if (userId) {
        const rows = Object.entries(next).map(([date, record]) => ({ user_id: userId, date, record }))
        if (rows.length) {
          supabase
            .from("days")
            .upsert(rows)
            .then(({ error }) => {
              if (error) console.error("importar días:", error.message)
            })
        }
      }
    },
    [userId],
  )

  return { store, ready, getDay, updateDay, persist }
}
