"use client"

import { useState } from "react"
import { Plus, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { type FoodItem, type Meal, uid, EATING_WINDOWS, mealTotals } from "@/lib/keto-data"

type Props = {
  photo?: string | null
  initialMeal?: Meal
  title?: string
  submitLabel?: string
  onSubmit: (meal: Meal) => void
  onCancel: () => void
}

type Row = {
  id: string
  name: string
  qty: string
  kcal: string
  protein: string
  fat: string
  carbs: string
}

function emptyRow(): Row {
  return { id: uid(), name: "", qty: "", kcal: "", protein: "", fat: "", carbs: "" }
}

function rowFromItem(it: FoodItem): Row {
  return {
    id: it.id,
    name: it.name,
    qty: it.qty ? String(it.qty) : "",
    kcal: String(it.kcal),
    protein: String(it.protein),
    fat: String(it.fat),
    carbs: String(it.carbs),
  }
}

function n(v: string): number {
  const x = Number(v.replace(",", "."))
  return Number.isFinite(x) ? x : 0
}

export function MealForm({ photo = null, initialMeal, title = "Registrar comida", submitLabel = "Agregar al registro de hoy", onSubmit, onCancel }: Props) {
  const [window_, setWindow] = useState<string>(initialMeal?.window ?? "almuerzo")
  const [rows, setRows] = useState<Row[]>(() =>
    initialMeal && initialMeal.items.length > 0 ? initialMeal.items.map(rowFromItem) : [emptyRow()],
  )

  const items: FoodItem[] = rows
    .filter((r) => r.name.trim())
    .map((r) => ({
      id: r.id,
      name: r.name.trim(),
      qty: n(r.qty),
      kcal: n(r.kcal),
      protein: n(r.protein),
      fat: n(r.fat),
      carbs: n(r.carbs),
    }))

  const totals = mealTotals({ id: "tmp", photo: null, window: window_, items })

  function update(id: string, field: keyof Row, value: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  function handleSubmit() {
    if (items.length === 0) return
    onSubmit({ id: initialMeal?.id ?? uid(), photo: initialMeal?.photo ?? photo, window: window_, items })
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold">{title}</h3>
        <button
          onClick={onCancel}
          aria-label="Cancelar"
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-5" />
        </button>
      </div>

      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo || "/placeholder.svg"} alt="Foto de la comida" className="mb-3 h-40 w-full rounded-lg object-cover" />
      )}

      <div className="mb-3">
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Ventana de comida</label>
        <div className="flex flex-wrap gap-2">
          {EATING_WINDOWS.map((w) => (
            <button
              key={w.key}
              onClick={() => setWindow(w.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                window_ === w.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {rows.map((row, idx) => (
          <div key={row.id} className="rounded-lg border border-border bg-background p-3">
            <div className="mb-2 flex items-center gap-2">
              <input
                value={row.name}
                onChange={(e) => update(row.id, "name", e.target.value)}
                placeholder={`Alimento ${idx + 1}`}
                className="flex-1 rounded-md border border-input bg-card px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              {rows.length > 1 && (
                <button
                  onClick={() => setRows((p) => p.filter((r) => r.id !== row.id))}
                  aria-label="Eliminar fila"
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              <Field label="Cant. (g)" value={row.qty} onChange={(v) => update(row.id, "qty", v)} />
              <Field label="Kcal" value={row.kcal} onChange={(v) => update(row.id, "kcal", v)} />
              <Field label="Prot." value={row.protein} onChange={(v) => update(row.id, "protein", v)} />
              <Field label="Grasa" value={row.fat} onChange={(v) => update(row.id, "fat", v)} />
              <Field label="Carbs" value={row.carbs} onChange={(v) => update(row.id, "carbs", v)} />
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setRows((p) => [...p, emptyRow()])}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2 text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary"
      >
        <Plus className="size-4" /> Agregar alimento
      </button>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-xs tabular-nums">
        <span className="font-semibold text-foreground">Total</span>
        <span className="text-muted-foreground">
          {Math.round(totals.kcal)} kcal · {Math.round(totals.protein)}P · {Math.round(totals.fat)}G ·{" "}
          {Math.round(totals.carbs * 10) / 10}C
        </span>
      </div>

      <Button onClick={handleSubmit} disabled={items.length === 0} className="mt-3 w-full">
        {submitLabel}
      </Button>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</span>
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-card px-2 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  )
}
