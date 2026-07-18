"use client"

import { useState } from "react"
import { Droplet, Footprints, Pill, Trash2, Camera, Check, GlassWater, Minus, Plus, ChevronLeft, ChevronRight, SlidersHorizontal, Flame, Target, PartyPopper, Pencil, Undo2 } from "lucide-react"
import { MacroBar } from "@/components/macro-bar"
import { QuickLog } from "@/components/quick-log"
import { MealForm } from "@/components/meal-form"
import { WorkoutLog } from "@/components/workout-log"
import { ConsistencyCard } from "@/components/consistency-card"
import { InfoTip } from "@/components/info-tip"
import {
  type DayRecord,
  type FoodItem,
  type Meal,
  type Workout,
  WATER_BOTTLE_ML,
  EATING_WINDOWS,
  dayTotals,
  mealTotals,
  formatLargo,
  planWeek,
  planDayNumber,
  PLAN_WEEKS,
  magnesioDosis,
  windowForHour,
  uid,
} from "@/lib/keto-data"
import { type PlanTargets } from "@/lib/plan-defaults"
import { useDailyInsights, type QuickFood } from "@/lib/use-daily-insights"
import { PortionStepper } from "@/components/portion-stepper"
import { cn } from "@/lib/utils"

type Props = {
  date: string
  today: string
  userId: string
  record: DayRecord
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
  targets: PlanTargets
  weightKg: number
  isToday: boolean
  onPrevDay: () => void
  onNextDay: () => void
  onToday: () => void
}

export function TabHoy({ date, today, userId, record, updateDay, targets, weightKg, isToday, onPrevDay, onNextDay, onToday }: Props) {
  const [adjustId, setAdjustId] = useState<string | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [undo, setUndo] = useState<{ meal: Meal; index: number } | null>(null)
  const [stepsDraft, setStepsDraft] = useState<string | null>(null)
  const totals = dayTotals(record)
  const { frequent, streak, consistency } = useDailyInsights(userId, today, targets)

  // carga rápida: un toque suma un alimento frecuente a la ventana de la hora actual
  function quickAdd(f: QuickFood) {
    const win = windowForHour(new Date().getHours())
    const item: FoodItem = {
      id: uid(),
      name: f.name,
      qty: f.qty,
      kcal: f.kcal,
      protein: f.protein,
      fat: f.fat,
      carbs: f.carbs,
    }
    updateDay(date, (rec) => ({ ...rec, meals: [...rec.meals, { id: uid(), photo: null, window: win, items: [item] }] }))
  }

  const carbsLeft = Math.round((targets.carbs - totals.carbs) * 10) / 10
  const kcalLeft = Math.round(targets.kcal - totals.kcal)
  const onTarget = record.meals.length > 0 && totals.carbs <= targets.carbs
  const nowWindow = EATING_WINDOWS.find((w) => w.key === windowForHour(new Date().getHours()))?.label ?? "comida"
  const week = planWeek(date)
  const dayNum = planDayNumber(date)

  const bottles = Math.max(1, Math.round(targets.water / WATER_BOTTLE_ML))
  const filledBottles = Math.floor(record.water / WATER_BOTTLE_ML)
  const waterMin = targets.water * 0.66

  // borrar con opción de deshacer: se quita ya, pero se guarda para reponer
  function removeMeal(meal: Meal, index: number) {
    updateDay(date, (rec) => ({ ...rec, meals: rec.meals.filter((m) => m.id !== meal.id) }))
    if (adjustId === meal.id) setAdjustId(null)
    if (editId === meal.id) setEditId(null)
    setUndo({ meal, index })
    setTimeout(() => setUndo((u) => (u && u.meal.id === meal.id ? null : u)), 5000)
  }

  function undoDelete() {
    if (!undo) return
    const { meal, index } = undo
    updateDay(date, (rec) => {
      const meals = [...rec.meals]
      meals.splice(Math.min(index, meals.length), 0, meal)
      return { ...rec, meals }
    })
    setUndo(null)
  }

  function saveMeal(m: Meal) {
    updateDay(date, (rec) => ({ ...rec, meals: rec.meals.map((x) => (x.id === m.id ? m : x)) }))
    setEditId(null)
  }

  // graduar cuánto se consumió realmente de un alimento (factor 0–1.5)
  function setConsumed(mealId: string, itemId: string, factor: number) {
    const f = Math.max(0, Math.round(factor * 100) / 100)
    updateDay(date, (rec) => ({
      ...rec,
      meals: rec.meals.map((m) =>
        m.id !== mealId ? m : { ...m, items: m.items.map((it) => (it.id !== itemId ? it : { ...it, consumed: f })) },
      ),
    }))
  }

  function setWater(ml: number) {
    updateDay(date, (rec) => ({ ...rec, water: Math.max(0, ml) }))
  }

  function addWater(ml: number) {
    updateDay(date, (rec) => ({ ...rec, water: Math.max(0, rec.water + ml) }))
  }

  // tocar una botella: la llena (y las anteriores) o la vacía si ya estaba llena
  function toggleBottle(index: number) {
    const target = (index + 1) * WATER_BOTTLE_ML
    setWater(record.water >= target ? index * WATER_BOTTLE_ML : target)
  }

  function setSteps(v: number) {
    updateDay(date, (rec) => ({ ...rec, steps: Math.max(0, v) }))
  }

  function updateWorkouts(updater: (list: Workout[]) => Workout[]) {
    updateDay(date, (rec) => ({ ...rec, workouts: updater(rec.workouts ?? []) }))
  }

  function toggleSupp(key: keyof DayRecord["supplements"]) {
    updateDay(date, (rec) => ({
      ...rec,
      supplements: { ...rec.supplements, [key]: !rec.supplements[key] },
    }))
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Header con navegación de días */}
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onPrevDay}
            aria-label="Día anterior"
            className="rounded-lg p-1.5 text-foreground hover:bg-background/50 active:scale-95"
          >
            <ChevronLeft className="size-5" />
          </button>
          <div className="min-w-0 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              Semana {week} de {PLAN_WEEKS} · Día {dayNum}
            </p>
            <h1 className="mt-0.5 text-base font-bold capitalize text-balance">{formatLargo(date)}</h1>
          </div>
          <button
            onClick={onNextDay}
            disabled={isToday}
            aria-label="Día siguiente"
            className="rounded-lg p-1.5 text-foreground hover:bg-background/50 active:scale-95 disabled:opacity-30"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
        {!isToday && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="rounded-full bg-warning/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning">
              Día anterior
            </span>
            <button onClick={onToday} className="text-xs font-medium text-primary underline-offset-2 hover:underline">
              Volver a hoy
            </button>
          </div>
        )}
      </header>

      {/* Racha + adherencia (motivación) */}
      {isToday && streak > 0 && (
        <section className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3">
            <Flame className="size-6 shrink-0 text-warning" />
            <div className="min-w-0">
              <p className="text-lg font-bold leading-none tabular-nums">{streak}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                {streak === 1 ? "día en fila" : "días en fila"}
                <InfoTip label="Qué es la racha" align="start">
                  Días seguidos, hasta hoy, en los que registraste comidas y te mantuviste dentro de
                  tu objetivo de carbs. Se corta si un día te pasás o no cargás nada.
                </InfoTip>
              </p>
            </div>
          </div>
          {consistency !== null && (
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3">
              <Target className={cn("size-6 shrink-0", consistency >= 80 ? "text-success" : "text-warning")} />
              <div className="min-w-0">
                <p className="text-lg font-bold leading-none tabular-nums">{consistency}%</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  consistencia semana
                  <InfoTip label="Qué es la consistencia" align="end">
                    Promedio de tu puntaje diario en la semana, combinando todos los parámetros del
                    plan (cetosis como pilar). Apuntá a 80% o más.
                  </InfoTip>
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Carga rápida de alimentos frecuentes */}
      {isToday && <QuickLog foods={frequent} onAdd={quickAdd} />}

      {/* Macros */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Macros del día</h2>
        <div className="flex flex-col gap-3">
          <MacroBar
            label="Calorías"
            value={totals.kcal}
            target={targets.kcal}
            unit=" kcal"
            note={record.meals.length > 0 ? (kcalLeft >= 0 ? `Te quedan ${kcalLeft} kcal` : `Te pasaste ${-kcalLeft} kcal`) : undefined}
            noteTone={kcalLeft >= 0 ? "muted" : "warning"}
            info={
              <InfoTip label="Cómo se cuentan las calorías" align="start">
                Es tu objetivo de energía del día según el plan. El entrenamiento se registra aparte
                y <span className="font-semibold">no</span> te suma calorías acá, para no romper el
                déficit.
              </InfoTip>
            }
          />
          <MacroBar label="Proteína" value={totals.protein} target={targets.protein} unit="g" />
          <MacroBar label="Grasa" value={totals.fat} target={targets.fat} unit="g" />
          <MacroBar
            label="Carbs netos"
            value={totals.carbs}
            target={targets.carbs}
            unit="g"
            invert
            note={record.meals.length > 0 ? (carbsLeft >= 0 ? `Te quedan ${carbsLeft} g de carbs` : `Te pasaste ${-carbsLeft} g de carbs`) : undefined}
            noteTone={carbsLeft >= 0 ? "success" : "warning"}
            info={
              <InfoTip label="Qué son los carbs netos" align="start">
                Carbohidratos netos = carbohidratos totales − fibra. Son los que realmente impactan
                la cetosis. En keto se apunta a mantenerlos bajos (tu objetivo: {targets.carbs} g).
              </InfoTip>
            }
          />
        </div>
        {onTarget && (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm font-medium text-success">
            <PartyPopper className="size-4 shrink-0" /> ¡Día en objetivo de carbs! Seguí así.
          </p>
        )}
      </section>

      {/* Consistencia del día (todos los parámetros, cetosis como pilar) */}
      <ConsistencyCard record={record} targets={targets} hasData={record.meals.length > 0} />

      {/* Comidas registradas */}
      {record.meals.length === 0 && (
        <p className="rounded-xl border border-dashed border-border bg-card p-4 text-center text-sm text-muted-foreground">
          {isToday ? (
            <>
              ¿Registrás tu <span className="font-semibold text-primary">{nowWindow.toLowerCase()}</span>? Tocá un atajo de arriba o el botón{" "}
              <span className="font-semibold text-primary">+</span>.
            </>
          ) : (
            <>
              Sin comidas registradas este día. Tocá el botón <span className="font-semibold text-primary">+</span> para agregar una.
            </>
          )}
        </p>
      )}
      {record.meals.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Comidas del día</h2>
          {record.meals.map((meal, index) => {
            const t = mealTotals(meal)
            const win = EATING_WINDOWS.find((w) => w.key === meal.window)
            return (
              <article key={meal.id} className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="flex gap-3 p-3">
                  {meal.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={meal.photo || "/placeholder.svg"} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <Camera className="size-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wide text-primary">
                        {win?.label ?? meal.window}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => {
                            setEditId(editId === meal.id ? null : meal.id)
                            setAdjustId(null)
                          }}
                          aria-label="Editar comida"
                          className={cn(
                            "rounded-lg p-2.5 hover:text-primary",
                            editId === meal.id ? "text-primary" : "text-muted-foreground",
                          )}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => {
                            setAdjustId(adjustId === meal.id ? null : meal.id)
                            setEditId(null)
                          }}
                          aria-label="Graduar consumo"
                          className={cn(
                            "rounded-lg p-2.5 hover:text-primary",
                            adjustId === meal.id ? "text-primary" : "text-muted-foreground",
                          )}
                        >
                          <SlidersHorizontal className="size-4" />
                        </button>
                        <button
                          onClick={() => removeMeal(meal, index)}
                          aria-label="Eliminar comida"
                          className="ml-1 rounded-lg p-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                    <p className="truncate text-sm text-foreground">
                      {meal.items.map((i) => i.name).join(", ")}
                    </p>
                    <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                      {Math.round(t.kcal)} kcal · {Math.round(t.protein)}P · {Math.round(t.fat)}G ·{" "}
                      {Math.round(t.carbs * 10) / 10}C
                    </p>
                  </div>
                </div>

                {editId === meal.id && (
                  <div className="border-t border-border p-3">
                    <MealForm
                      initialMeal={meal}
                      title="Editar comida"
                      submitLabel="Guardar cambios"
                      onSubmit={saveMeal}
                      onCancel={() => setEditId(null)}
                    />
                  </div>
                )}

                {adjustId === meal.id && (
                  <div className="flex flex-col gap-3 border-t border-border bg-background/40 p-3">
                    <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      Graduá lo que realmente comiste:
                      <InfoTip label="Cómo graduar el consumo" align="start">
                        Si no te terminaste una porción, ajustá el porcentaje o los gramos reales. Los
                        macros del día se recalculan según lo que de verdad comiste.
                      </InfoTip>
                    </p>
                    {meal.items.map((it) => {
                      const f = it.consumed ?? 1
                      return (
                        <div key={it.id}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="min-w-0 flex-1 truncate">{it.name}</span>
                            <span className="shrink-0 tabular-nums text-muted-foreground">
                              {Math.round(f * 100)}%{it.qty > 0 ? ` · ${Math.round(it.qty * f)}g` : ""}
                            </span>
                          </div>
                          <div className="mt-1 flex gap-1.5">
                            {[0.25, 0.5, 0.75, 1].map((c) => (
                              <button
                                key={c}
                                onClick={() => setConsumed(meal.id, it.id, c)}
                                className={cn(
                                  "flex-1 rounded-md py-1 text-[11px] font-medium transition-colors",
                                  Math.abs(f - c) < 0.01 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                                )}
                              >
                                {c === 1 ? "Todo" : `${c * 100}%`}
                              </button>
                            ))}
                          </div>
                          {it.qty > 0 ? (
                            <div className="mt-2">
                              <PortionStepper
                                value={Math.round(it.qty * f)}
                                onChange={(v) => setConsumed(meal.id, it.id, v / it.qty)}
                                step={10}
                                min={0}
                                suffix={`g de ${it.qty}g`}
                                size="sm"
                              />
                            </div>
                          ) : (
                            <div className="mt-2">
                              <PortionStepper
                                value={f}
                                onChange={(v) => setConsumed(meal.id, it.id, v)}
                                step={0.5}
                                min={0}
                                suffix="× lo cargado"
                                size="sm"
                              />
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </article>
            )
          })}
        </section>
      )}

      {/* Agua — checklist de botellas de 500 ml */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Droplet className="size-4 text-primary" /> Agua
          </h2>
          <span className="text-sm tabular-nums text-muted-foreground">
            <span className="font-semibold text-foreground">{Math.min(filledBottles, bottles)}</span>/{bottles} ·{" "}
            <span className="font-semibold text-foreground">{(record.water / 1000).toFixed(1)}</span> /{" "}
            {(targets.water / 1000).toFixed(1)} L
          </span>
        </div>

        {/* botellas tocables */}
        <div className="mb-3 grid grid-cols-6 gap-2">
          {Array.from({ length: bottles }).map((_, i) => {
            const done = i < filledBottles
            return (
              <button
                key={i}
                onClick={() => toggleBottle(i)}
                aria-label={`Botella ${i + 1} de ${bottles}`}
                aria-pressed={done}
                className={cn(
                  "flex aspect-[3/4] flex-col items-center justify-center rounded-lg border transition-colors active:scale-95",
                  done
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40",
                )}
              >
                <GlassWater className="size-6" />
                {done && <Check className="-mt-1 size-3" />}
              </button>
            )
          })}
        </div>

        {/* progreso + ajuste manual */}
        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              record.water >= waterMin ? "bg-success" : "bg-warning",
            )}
            style={{ width: `${Math.min(100, (record.water / targets.water) * 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Ajuste manual (vaso)</span>
          <div className="flex gap-2">
            <button
              onClick={() => addWater(-250)}
              aria-label="Restar 250 ml"
              className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-primary/50 active:scale-95"
            >
              <Minus className="size-4" />
            </button>
            <button
              onClick={() => addWater(250)}
              aria-label="Sumar 250 ml"
              className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-primary/50 active:scale-95"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Pasos */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Footprints className="size-4 text-primary" /> Pasos
          </h2>
          <span className="text-sm tabular-nums text-muted-foreground">
            <span className="font-semibold text-foreground">{record.steps.toLocaleString("es-AR")}</span> /{" "}
            {targets.steps.toLocaleString("es-AR")}
          </span>
        </div>
        <div className="mb-3 h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              record.steps >= targets.steps ? "bg-success" : "bg-primary",
            )}
            style={{ width: `${Math.min(100, (record.steps / targets.steps) * 100)}%` }}
          />
        </div>
        <input
          type="number"
          inputMode="numeric"
          value={stepsDraft ?? (record.steps ? String(record.steps) : "")}
          placeholder="Ingresar pasos"
          onChange={(e) => setStepsDraft(e.target.value)}
          onBlur={() => {
            if (stepsDraft !== null) {
              const v = stepsDraft.trim()
              if (v !== "") setSteps(Number(v.replace(",", ".")) || 0)
              setStepsDraft(null)
            }
          }}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
        />
      </section>

      {/* Entrenamiento (pesas / correr / cardio) */}
      <WorkoutLog
        workouts={record.workouts ?? []}
        weightKg={weightKg}
        onChange={updateWorkouts}
        onAddSteps={(n) => updateDay(date, (rec) => ({ ...rec, steps: Math.max(0, (rec.steps || 0) + n) }))}
      />

      {/* Suplementos */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Pill className="size-4 text-primary" /> Suplementos
        </h2>
        <div className="flex flex-col gap-2">
          <SuppRow
            label={`Magnesio — ${magnesioDosis(week)}`}
            checked={record.supplements.magnesio}
            onToggle={() => toggleSupp("magnesio")}
          />
          <SuppRow
            label="Omega-3 — 1 con almuerzo"
            checked={record.supplements.omega3Almuerzo}
            onToggle={() => toggleSupp("omega3Almuerzo")}
          />
          <SuppRow
            label="Omega-3 — 1 con cena"
            checked={record.supplements.omega3Cena}
            onToggle={() => toggleSupp("omega3Cena")}
          />
        </div>
      </section>

      {/* Notas */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Notas del día</h2>
        <textarea
          value={record.notes}
          onChange={(e) => updateDay(date, (rec) => ({ ...rec, notes: e.target.value }))}
          rows={3}
          placeholder="Cómo te sentiste, energía, síntomas…"
          className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </section>

      {/* Toast: deshacer eliminación de comida */}
      {undo && (
        <div className="fixed inset-x-0 bottom-24 z-40 mx-auto flex max-w-[430px] items-center justify-between gap-3 px-4">
          <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-lg">
            <span className="text-sm">Comida eliminada</span>
            <button
              onClick={undoDelete}
              className="flex items-center gap-1.5 text-sm font-semibold text-primary active:scale-95"
            >
              <Undo2 className="size-4" /> Deshacer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SuppRow({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5 text-left text-sm hover:border-primary/50"
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card",
        )}
      >
        {checked && <Check className="size-3.5" />}
      </span>
      <span className={cn(checked ? "text-foreground" : "text-muted-foreground")}>{label}</span>
    </button>
  )
}
