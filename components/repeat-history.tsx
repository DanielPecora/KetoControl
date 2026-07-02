"use client"

import { useEffect, useState } from "react"
import { CalendarClock, Plus, ChefHat, CheckCircle2, ChevronDown, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  type DayRecord,
  type Meal,
  type Store,
  EATING_WINDOWS,
  formatLargo,
  mealTotals,
  toISODate,
  uid,
} from "@/lib/keto-data"
import { type Recipe } from "@/lib/recipes"
import { fetchAllDays } from "@/lib/use-days"
import { cn } from "@/lib/utils"

type Props = {
  today: string
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
  onSaveRecipe: (recipe: Recipe) => void
}

function windowLabel(key: string): string {
  return EATING_WINDOWS.find((w) => w.key === key)?.label ?? key
}

// Navega los días anteriores para repetir una comida en hoy o guardarla como receta.
export function RepeatHistory({ today, updateDay, onSaveRecipe }: Props) {
  const [store, setStore] = useState<Store | null>(null)
  const [openDay, setOpenDay] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [recipeName, setRecipeName] = useState("")
  const [flash, setFlash] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchAllDays().then((s) => {
      if (!active) return
      setStore(s)
      const recent = Object.keys(s)
        .filter((d) => d !== today && s[d]?.meals?.length)
        .sort()
        .reverse()
      setOpenDay(recent[0] ?? null)
    })
    return () => {
      active = false
    }
  }, [today])

  if (!store) return <p className="p-2 text-sm text-muted-foreground">Cargando tu historial…</p>

  const days = Object.keys(store)
    .filter((d) => d !== today && store[d]?.meals?.length)
    .sort()
    .reverse()

  if (days.length === 0) {
    return <p className="p-2 text-sm text-muted-foreground">No hay días anteriores con comidas para repetir.</p>
  }

  function repeat(meal: Meal) {
    const copy: Meal = {
      id: uid(),
      photo: meal.photo,
      window: meal.window,
      items: meal.items.map((it) => ({ ...it, id: uid() })),
    }
    updateDay(today, (rec) => ({ ...rec, meals: [...rec.meals, copy] }))
    setFlash(`rep-${meal.id}`)
    setTimeout(() => setFlash(null), 1600)
  }

  function startSave(meal: Meal) {
    setSavingId(meal.id)
    setRecipeName(meal.items.map((i) => i.name).join(", ").slice(0, 60))
  }

  function confirmSave(meal: Meal) {
    const name = recipeName.trim()
    if (!name) return
    const recipe: Recipe = {
      id: uid(),
      name,
      photo: meal.photo,
      servings: 1,
      ingredients: meal.items.map((it) => ({
        id: uid(),
        name: it.name,
        qty: it.qty,
        kcal: it.kcal,
        protein: it.protein,
        fat: it.fat,
        carbs: it.carbs,
      })),
      instructions: "",
      createdAt: toISODate(new Date()),
    }
    onSaveRecipe(recipe)
    setSavingId(null)
    setFlash(`rec-${meal.id}`)
    setTimeout(() => setFlash(null), 1600)
  }

  return (
    <div className="flex flex-col gap-2">
      {days.map((date) => {
        const rec = store[date]
        const isOpen = openDay === date
        return (
          <div key={date} className="overflow-hidden rounded-xl border border-border bg-card">
            <button
              onClick={() => setOpenDay(isOpen ? null : date)}
              className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-medium capitalize">
                <CalendarClock className="size-4 shrink-0 text-primary" />
                {formatLargo(date)}
              </span>
              <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                {rec.meals.length} {rec.meals.length === 1 ? "comida" : "comidas"}
                <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
              </span>
            </button>

            {isOpen && (
              <div className="flex flex-col gap-2 border-t border-border bg-background/40 p-2.5">
                {rec.meals.map((meal) => {
                  const t = mealTotals(meal)
                  return (
                    <div key={meal.id} className="rounded-lg border border-border bg-card p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-wide text-primary">
                          {windowLabel(meal.window)}
                        </span>
                        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                          {Math.round(t.kcal)} kcal · {Math.round(t.protein)}P
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm">{meal.items.map((i) => i.name).join(", ")}</p>

                      {savingId === meal.id ? (
                        <div className="mt-2 flex items-center gap-1.5">
                          <input
                            autoFocus
                            value={recipeName}
                            onChange={(e) => setRecipeName(e.target.value)}
                            placeholder="Nombre de la receta"
                            className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                          />
                          <button
                            onClick={() => confirmSave(meal)}
                            disabled={!recipeName.trim()}
                            aria-label="Guardar receta"
                            className="shrink-0 rounded-md bg-primary p-1.5 text-primary-foreground disabled:opacity-40"
                          >
                            <Save className="size-4" />
                          </button>
                          <button
                            onClick={() => setSavingId(null)}
                            aria-label="Cancelar"
                            className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:text-foreground"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex gap-1.5">
                          <Button size="sm" onClick={() => repeat(meal)} className="flex-1">
                            {flash === `rep-${meal.id}` ? <CheckCircle2 className="size-4" /> : <Plus className="size-4" />}
                            {flash === `rep-${meal.id}` ? "Agregado" : "A hoy"}
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => startSave(meal)} className="flex-1">
                            {flash === `rec-${meal.id}` ? <CheckCircle2 className="size-4" /> : <ChefHat className="size-4" />}
                            {flash === `rec-${meal.id}` ? "Guardada" : "Receta"}
                          </Button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
