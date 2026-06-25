"use client"

import { useState } from "react"
import { UtensilsCrossed, Info, Layers, AlertTriangle } from "lucide-react"
import {
  WEEK_VARIANTS,
  type WeekVariantKey,
  WEEKLY_PLAN,
  WEEKLY_PLAN_NOTE,
  NUTRIENTS_BY_MEAL,
  NUTRIENTS_TOTAL,
  NUTRIENTS_COMPARE,
  NUTRIENTS_NOTE,
  PHASES,
  MACRO_TARGETS,
} from "@/lib/plan-data"
import { planWeek } from "@/lib/keto-data"
import { cn } from "@/lib/utils"

type Props = { today: string }

export function TabMenu({ today }: Props) {
  const [variant, setVariant] = useState<WeekVariantKey>("lmv")
  const currentWeek = planWeek(today)
  const currentPhase = currentWeek <= 2 ? 0 : currentWeek <= 8 ? 1 : currentWeek <= 12 ? 2 : 3

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <UtensilsCrossed className="size-5 text-primary" /> Plan de comidas
        </h1>
        <p className="text-sm text-muted-foreground">Menú semanal keto · objetivos y fases</p>
      </header>

      {/* Selector de día */}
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

      {/* Comidas del día seleccionado */}
      <section className="flex flex-col gap-3">
        {WEEKLY_PLAN.map((m) => (
          <article key={m.comida} className="rounded-xl border border-border bg-card p-4">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-primary">
                {m.comida} · {m.horario}
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {m.kcal} · {m.prot}
              </span>
            </div>
            <p className="text-sm text-foreground">{m.variants[variant]}</p>
          </article>
        ))}
        <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          {WEEKLY_PLAN_NOTE}
        </p>
      </section>

      {/* Objetivos de macros */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Objetivos calóricos y macros</h2>
        <div className="flex flex-col gap-2">
          {MACRO_TARGETS.map((t) => (
            <div key={t.macro} className="rounded-lg bg-background p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t.macro}</span>
                <span className="text-sm font-semibold tabular-nums text-primary">{t.objetivo}</span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{t.nota}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Nutrientes diarios */}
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

      {/* Objetivo vs consumo */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Objetivo vs. consumo estimado</h2>
        <div className="flex flex-col gap-2">
          {NUTRIENTS_COMPARE.map((c) => (
            <div key={c.nutriente} className="flex items-center justify-between gap-2 rounded-lg bg-background p-2.5 text-sm">
              <span className="font-medium">{c.nutriente}</span>
              <span className="tabular-nums text-muted-foreground">
                {c.consumo} / {c.objetivo}
              </span>
              <span className="shrink-0 text-xs">{c.estado}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          {NUTRIENTS_NOTE}
        </p>
      </section>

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
