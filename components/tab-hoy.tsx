"use client"

import { useRef, useState } from "react"
import { Camera, Droplet, Footprints, Pill, Trash2, FileSpreadsheet, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MacroBar } from "@/components/macro-bar"
import { MealForm } from "@/components/meal-form"
import {
  type DayRecord,
  type Meal,
  TARGETS,
  WATER_GOAL_ML,
  WATER_MIN_ML,
  STEPS_GOAL,
  EATING_WINDOWS,
  dayTotals,
  mealTotals,
  formatLargo,
  planWeek,
  planDayNumber,
  PLAN_WEEKS,
  magnesioDosis,
  uid,
} from "@/lib/keto-data"
import { parseXlsx, type ParsedImport } from "@/lib/xlsx-utils"
import { cn } from "@/lib/utils"

type Props = {
  date: string
  record: DayRecord
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
}

export function TabHoy({ date, record, updateDay }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [xlsxPreview, setXlsxPreview] = useState<ParsedImport | null>(null)

  const totals = dayTotals(record)
  const week = planWeek(date)
  const dayNum = planDayNumber(date)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const isXlsx = /\.xlsx?$/i.test(file.name) || file.type.includes("sheet")
    if (isXlsx) {
      parseXlsx(file).then((parsed) => setXlsxPreview(parsed))
    } else {
      const reader = new FileReader()
      reader.onload = () => {
        setPendingPhoto(reader.result as string)
        setShowForm(true)
      }
      reader.readAsDataURL(file)
    }
    e.target.value = ""
  }

  function addMeal(meal: Meal) {
    updateDay(date, (rec) => ({ ...rec, meals: [...rec.meals, meal] }))
    setShowForm(false)
    setPendingPhoto(null)
  }

  function removeMeal(id: string) {
    updateDay(date, (rec) => ({ ...rec, meals: rec.meals.filter((m) => m.id !== id) }))
  }

  function confirmXlsx() {
    if (!xlsxPreview) return
    const meal: Meal = { id: uid(), photo: null, window: "almuerzo", items: xlsxPreview.items }
    updateDay(date, (rec) => ({
      ...rec,
      meals: xlsxPreview.items.length ? [...rec.meals, meal] : rec.meals,
      water: xlsxPreview.water || rec.water,
      steps: xlsxPreview.steps || rec.steps,
      notes: xlsxPreview.notes || rec.notes,
      supplements: {
        magnesio: xlsxPreview.supplements.magnesio || rec.supplements.magnesio,
        omega3Almuerzo: xlsxPreview.supplements.omega3Almuerzo || rec.supplements.omega3Almuerzo,
        omega3Cena: xlsxPreview.supplements.omega3Cena || rec.supplements.omega3Cena,
      },
    }))
    setXlsxPreview(null)
  }

  function addWater(ml: number) {
    updateDay(date, (rec) => ({ ...rec, water: Math.max(0, rec.water + ml) }))
  }

  function setSteps(v: number) {
    updateDay(date, (rec) => ({ ...rec, steps: Math.max(0, v) }))
  }

  function toggleSupp(key: keyof DayRecord["supplements"]) {
    updateDay(date, (rec) => ({
      ...rec,
      supplements: { ...rec.supplements, [key]: !rec.supplements[key] },
    }))
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Header */}
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-primary">
          Semana {week} de {PLAN_WEEKS} · Día {dayNum}
        </p>
        <h1 className="mt-1 text-lg font-bold capitalize text-balance">{formatLargo(date)}</h1>
      </header>

      {/* Macros */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Macros del día</h2>
        <div className="flex flex-col gap-3">
          <MacroBar label="Calorías" value={totals.kcal} target={TARGETS.kcal} unit=" kcal" />
          <MacroBar label="Proteína" value={totals.protein} target={TARGETS.protein} unit="g" />
          <MacroBar label="Grasa" value={totals.fat} target={TARGETS.fat} unit="g" />
          <MacroBar label="Carbs netos" value={totals.carbs} target={TARGETS.carbs} unit="g" invert />
        </div>
      </section>

      {/* Registrar comida */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onChange={handleFile}
        className="hidden"
      />
      {!showForm && !xlsxPreview && (
        <Button onClick={() => fileRef.current?.click()} size="lg" className="h-14 w-full text-base">
          <Camera className="size-5" /> Registrar comida
        </Button>
      )}

      {/* Vista previa de importación xlsx */}
      {xlsxPreview && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <div className="mb-2 flex items-center gap-2 text-accent">
            <FileSpreadsheet className="size-5" />
            <h3 className="font-semibold">Confirmar importación</h3>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">
            Se detectaron {xlsxPreview.items.length} alimentos
            {xlsxPreview.water ? ` · ${xlsxPreview.water}ml agua` : ""}
            {xlsxPreview.steps ? ` · ${xlsxPreview.steps} pasos` : ""}.
          </p>
          <ul className="mb-3 max-h-40 space-y-1 overflow-auto text-sm">
            {xlsxPreview.items.map((it) => (
              <li key={it.id} className="flex justify-between border-b border-border/50 py-1">
                <span>{it.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {it.kcal}kcal · {it.carbs}C
                </span>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Button onClick={confirmXlsx} className="flex-1">
              <Check className="size-4" /> Importar
            </Button>
            <Button variant="secondary" onClick={() => setXlsxPreview(null)} className="flex-1">
              Cancelar
            </Button>
          </div>
        </section>
      )}

      {/* Formulario de comida */}
      {showForm && (
        <MealForm
          photo={pendingPhoto}
          onSubmit={addMeal}
          onCancel={() => {
            setShowForm(false)
            setPendingPhoto(null)
          }}
        />
      )}

      {/* Comidas registradas */}
      {record.meals.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Comidas de hoy</h2>
          {record.meals.map((meal) => {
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
                      <button
                        onClick={() => removeMeal(meal.id)}
                        aria-label="Eliminar comida"
                        className="rounded p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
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
              </article>
            )
          })}
        </section>
      )}

      {/* Agua */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Droplet className="size-4 text-primary" /> Agua
          </h2>
          <span className="text-sm tabular-nums text-muted-foreground">
            <span className="font-semibold text-foreground">{(record.water / 1000).toFixed(2)}</span> / 2–3 L
          </span>
        </div>
        <div className="mb-3 h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              record.water >= WATER_MIN_ML ? "bg-success" : "bg-warning",
            )}
            style={{ width: `${Math.min(100, (record.water / WATER_GOAL_ML) * 100)}%` }}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => addWater(250)}>
            + 250 ml
          </Button>
          <Button variant="secondary" className="flex-1" onClick={() => addWater(-250)}>
            − 250 ml
          </Button>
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
            {STEPS_GOAL.toLocaleString("es-AR")}
          </span>
        </div>
        <div className="mb-3 h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              record.steps >= STEPS_GOAL ? "bg-success" : "bg-primary",
            )}
            style={{ width: `${Math.min(100, (record.steps / STEPS_GOAL) * 100)}%` }}
          />
        </div>
        <input
          type="number"
          inputMode="numeric"
          value={record.steps || ""}
          placeholder="Ingresar pasos"
          onChange={(e) => setSteps(Number(e.target.value))}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
        />
      </section>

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
