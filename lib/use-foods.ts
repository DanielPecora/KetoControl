"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { type Food, BUILTIN_FOODS } from "./foods"
import { uid } from "./keto-data"
import { supabase } from "./supabase"

// Alimentos del usuario (tabla "foods") + base incorporada, para autocompletar.
export function useFoods(userId: string | null) {
  const [custom, setCustom] = useState<Food[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setCustom([])
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("foods")
      .select("data")
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error("cargar alimentos:", error.message)
        setCustom(data ? data.map((r) => (r as { data: Food }).data) : [])
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId])

  // combinados: primero los del usuario (pueden pisar a los incorporados con mismo nombre)
  const foods = useMemo(() => {
    const seen = new Set<string>()
    const out: Food[] = []
    for (const f of [...custom, ...BUILTIN_FOODS]) {
      const key = f.name.trim().toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      out.push(f)
    }
    return out.sort((a, b) => a.name.localeCompare(b.name))
  }, [custom])

  // guarda un alimento nuevo (macros por 100 g)
  const addFood = useCallback(
    (food: Omit<Food, "id">): Food => {
      const saved: Food = { ...food, id: uid() }
      setCustom((prev) => [saved, ...prev.filter((f) => f.name.toLowerCase() !== food.name.toLowerCase())])
      if (userId) {
        supabase
          .from("foods")
          .upsert({ user_id: userId, id: saved.id, data: saved })
          .then(({ error }) => {
            if (error) console.error("guardar alimento:", error.message)
          })
      }
      return saved
    },
    [userId],
  )

  return { foods, ready, addFood }
}
