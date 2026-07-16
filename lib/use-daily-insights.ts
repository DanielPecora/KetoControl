"use client"

import { useMemo } from "react"
import { type FoodItem, PLAN_START, addDays, planWeek } from "./keto-data"
import { dayConsistency, type ConsistencyTargets } from "./consistency"
import { useDaysRange } from "./use-days"

export type QuickFood = {
  name: string
  qty: number
  kcal: number
  protein: number
  fat: number
  carbs: number
}

// Un solo fetch del historial del reto → alimentos frecuentes, racha y consistencia.
export function useDailyInsights(userId: string | null, today: string, targets: ConsistencyTargets) {
  const { store, ready } = useDaysRange(userId, PLAN_START, today)

  return useMemo(() => {
    const hasMeals = (d: string) => (store[d]?.meals?.length ?? 0) > 0

    // ----- alimentos frecuentes (dedup por nombre, se queda con el último cargado) -----
    const counts = new Map<string, { count: number; last: FoodItem }>()
    for (const d of Object.keys(store).sort()) {
      for (const meal of store[d]?.meals ?? []) {
        for (const it of meal.items) {
          const key = it.name.trim().toLowerCase()
          if (!key) continue
          const prev = counts.get(key)
          counts.set(key, { count: (prev?.count ?? 0) + 1, last: it })
        }
      }
    }
    const frequent: QuickFood[] = [...counts.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
      .map(({ last }) => ({
        name: last.name,
        qty: last.qty,
        kcal: last.kcal,
        protein: last.protein,
        fat: last.fat,
        carbs: last.carbs,
      }))

    // ----- racha: días consecutivos con comidas, terminando hoy o ayer -----
    let streak = 0
    let cursor = hasMeals(today) ? today : addDays(today, -1)
    while (hasMeals(cursor)) {
      streak++
      cursor = addDays(cursor, -1)
    }

    // ----- consistencia de la semana actual: promedio del puntaje diario -----
    const wk = planWeek(today)
    const weekDays = Object.keys(store).filter((d) => planWeek(d) === wk && hasMeals(d))
    const consistency = weekDays.length
      ? Math.round(
          weekDays.reduce((acc, d) => acc + dayConsistency(store[d], targets).score, 0) / weekDays.length,
        )
      : null

    return { frequent, streak, consistency, ready }
  }, [store, today, targets, ready])
}
