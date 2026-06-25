"use client"

import { useCallback, useEffect, useState } from "react"
import { type DayRecord, type Store, emptyDay } from "./keto-data"
import { supabase } from "./supabase"

// Solo el día de hoy (lo que usa la pantalla principal y el botón +).
export function useToday(userId: string | null, today: string) {
  const [record, setRecord] = useState<DayRecord>(emptyDay(today))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setRecord(emptyDay(today))
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("days")
      .select("record")
      .eq("date", today)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return
        setRecord((data?.record as DayRecord) ?? emptyDay(today))
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId, today])

  // mantiene compatibilidad con la firma updateDay(date, updater); en la práctica siempre es "today"
  const updateDay = useCallback(
    (date: string, updater: (rec: DayRecord) => DayRecord) => {
      setRecord((prev) => {
        const base = date === today ? prev : emptyDay(date)
        const rec = updater(base)
        if (userId) {
          supabase
            .from("days")
            .upsert({ user_id: userId, date, record: rec })
            .then(({ error }) => {
              if (error) console.error("guardar día:", error.message)
            })
        }
        return date === today ? rec : prev
      })
    },
    [userId, today],
  )

  return { record, ready, updateDay }
}

// Un rango de días (semana / calendario), cargado bajo demanda.
export function useDaysRange(userId: string | null, from: string, to: string) {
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
      .gte("date", from)
      .lte("date", to)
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
  }, [userId, from, to])

  return { store, ready }
}

// Todos los días (solo para exportar) — se pide al tocar el botón.
export async function fetchAllDays(): Promise<Store> {
  const { data } = await supabase.from("days").select("date, record")
  const s: Store = {}
  if (data) for (const row of data) s[(row as { date: string }).date] = (row as { record: DayRecord }).record
  return s
}

// Guarda muchos días (para importar historial).
export async function upsertDays(userId: string, store: Store): Promise<void> {
  const rows = Object.entries(store).map(([date, record]) => ({ user_id: userId, date, record }))
  if (rows.length) await supabase.from("days").upsert(rows)
}
