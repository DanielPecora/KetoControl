"use client"

import { useState } from "react"
import { UtensilsCrossed, Info, Layers, AlertTriangle, Pencil, Check, X } from "lucide-react"
import {
  WEEK_VARIANTS,
  type WeekVariantKey,
  WEEKLY_PLAN_NOTE,
  NUTRIENTS_BY_MEAL,
  NUTRIENTS_TOTAL,
  NUTRIENTS_NOTE,
  PHASES,
} from "@/lib/plan-data"
import { type PlanData, type PlanMeal } from "@/lib/plan-defaults"
import { planWeek } from "@/lib/keto-data"
import { cn } from "@/lib/utils"

type Props = { today: string; plan: PlanData; updatePlan: (next: PlanData) => void }

export function TabMenu({ today, plan, updatePlan }: Props) {
  const [variant, setVariant] = useState<WeekVariantKey>("lmv")
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<PlanMeal[]>(plan.meals)
  const currentWeek = planWeek(today)
  const currentPhase = currentWeek <= 2 ? 0 : currentWeek <= 8 ? 1 : currentWeek <= 12 ? 2 : 3

  const meals = editing ? draft : plan.meals

  function startEdit() {
    setDraft(plan.meals.map((m) => ({ ...m, variants: { ...m.variants } })))
    setEditing(true)
  }
  function save() {
    updatePlan({ ...plan, meals: draft })
    setEditing(false)
  }
  function setMealField(idx: number, field: "kcal" | "prot", value: string) {
    setDraft((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)))
  }
  function setMealVariant(idx: number, value: string) {
    setDraft((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, variants: { ...m.variants, [variant]: value } } : m)),
    )
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <UtensilsCrossed className="size-5 text-primary" /> Plan de comidas
        </h1>
        <p className="text-sm text-muted-foreground">Menú semanal keto · objetivos y fases</p>
      </header>

      {/* Selector de día + editar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {WEEK_VARIANTS.map((v) => (
            <button
              key={v.key}
              onClick={() => setVariant(v.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                variant === v.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              {v.label}
            </button>
          ))}
        </div>
        {editing ? (
          <div className="flex items-center gap-1">
            <button onClick={() => setEditing(false)} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground">
              <X className="size-4" />
            </button>
            <button onClick={save} aria-label="Guardar" className="rounded-md bg-primary p-1 text-primary-foreground">
              <Check className="size-4" />
            </button>
          </div>
        ) : (
          <button onClick={startEdit} className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
            <Pencil className="size-3.5" /> Editar
          </button>
        )}
      </div>

      {/* Comidas del día seleccionado */}
      <section className="flex flex-col gap-3">
        {meals.map((m, idx) => (
          <article key={m.comida} className="rounded-xl border border-border bg-card p-4">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-primary">
                {m.comida} · {m.horario}
              </span>
              {editing ? (
                <div className="flex gap-1">
                  <input
                    value={m.kcal}
                    onChange={(e) => setMealField(idx, "kcal", e.target.value)}
                    className="w-20 rounded border border-input bg-background px-1.5 py-0.5 text-xs tabular-nums outline-none"
                  />
                  <input
                    value={m.prot}
                    onChange={(e) => setMealField(idx, "prot", e.target.value)}
                    className="w-14 rounded border border-input bg-background px-1.5 py-0.5 text-xs tabular-nums outline-none"
                  />
                </div>
              ) : (
                <span className="text-xs tabular-nums text-muted-foreground">
                  {m.kcal} · {m.prot}
                </span>
              )}
            </div>
            {editing ? (
              <textarea
                value={m.variants[variant]}
                onChange={(e) => setMealVariant(idx, e.target.value)}
                rows={2}
                className="w-full resize-none rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            ) : (
              <p className="text-sm text-foreground">{m.variants[variant]}</p>
            )}
          </article>
        ))}
        {!editing && (
          <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
            {WEEKLY_PLAN_NOTE}
          </p>
        )}
      </section>

      {/* Nutrientes diarios (referencia) */}
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <h2 className="border-b border-border p-3 text-sm font-semibold text-muted-foreground">
          Nutrientes diarios (promedio del plan)
        </h2>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="p-2 text-left font-medium">Comida</th>
              <th className="p-2 text-right font-medium">Kcal</th>
              <th className="p-2 text-right font-medium">Prot</th>
              <th className="p-2 text-right font-medium">Gras</th>
              <th className="p-2 text-right font-medium">Carbs</th>
              <th className="p-2 text-right font-medium">Fibra</th>
            </tr>
          </thead>
          <tbody>
            {NUTRIENTS_BY_MEAL.map((r) => (
              <tr key={r.meal} className="border-b border-border/50 tabular-nums">
                <td className="p-2 text-left">{r.meal}</td>
                <td className="p-2 text-right">{r.kcal}</td>
                <td className="p-2 text-right">{r.protein}</td>
                <td className="p-2 text-right">{r.fat}</td>
                <td className="p-2 text-right">{r.carbs}</td>
                <td className="p-2 text-right">{r.fiber}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-muted font-semibold tabular-nums">
              <td className="p-2 text-left">Total diario</td>
              <td className="p-2 text-right">{NUTRIENTS_TOTAL.kcal}</td>
              <td className="p-2 text-right">{NUTRIENTS_TOTAL.protein}</td>
              <td className="p-2 text-right">{NUTRIENTS_TOTAL.fat}</td>
              <td className="p-2 text-right">{NUTRIENTS_TOTAL.carbs}</td>
              <td className="p-2 text-right">{NUTRIENTS_TOTAL.fiber}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <p className="flex items-start gap-2 px-1 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        {NUTRIENTS_NOTE}
      </p>

      {/* Fases del plan */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Layers className="size-4" /> Fases del plan
        </h2>
        <div className="flex flex-col gap-2">
          {PHASES.map((p, i) => (
            <div
              key={p.fase}
              className={cn(
                "rounded-lg border p-3",
                i === currentPhase ? "border-primary bg-primary/10" : "border-border bg-background",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{p.fase}</span>
                <span className="text-xs text-muted-foreground">{p.periodo}</span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{p.desc}</p>
              {i === currentPhase && (
                <span className="mt-1 inline-block text-[10px] font-medium uppercase tracking-wide text-primary">
                  ← estás acá (semana {currentWeek})
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
