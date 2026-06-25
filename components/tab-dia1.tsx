"use client"

import { Sprout, AlertTriangle, Check, RotateCcw } from "lucide-react"
import { DAY1_SECTIONS, DAY1_WARNING, DAY1_CHECKLIST } from "@/lib/plan-data"
import { useChecklist } from "@/lib/use-checklist"
import { cn } from "@/lib/utils"

export function TabDia1({ userId }: { userId: string }) {
  const { checked, ready, toggle, reset } = useChecklist(userId, "dia1")
  const done = DAY1_CHECKLIST.filter((i) => checked[i.id]).length
  const total = DAY1_CHECKLIST.length

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <Sprout className="size-5 text-primary" /> Día 1 — Desintoxicación
        </h1>
        <p className="text-sm text-muted-foreground">Protocolo de inicio keto · 24/06/2026</p>
      </header>

      {/* Checklist primero (lo accionable) */}
      <section className="rounded-xl border border-accent/40 bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Checklist del día</h2>
          <span className="text-sm font-semibold tabular-nums text-primary">
            {done}/{total}
          </span>
        </div>
        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-success transition-all"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
        <div className="flex flex-col gap-2">
          {DAY1_CHECKLIST.map((item) => {
            const isDone = !!checked[item.id]
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                disabled={!ready}
                className={cn(
                  "flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-left text-sm transition-colors",
                  isDone ? "border-success/40 opacity-60" : "border-border hover:border-primary/50",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                    isDone ? "border-success bg-success text-background" : "border-input bg-card",
                  )}
                >
                  {isDone && <Check className="size-3.5" />}
                </span>
                <span className={cn(isDone && "line-through")}>{item.text}</span>
              </button>
            )
          })}
        </div>
        {done > 0 && (
          <button
            onClick={reset}
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"
          >
            <RotateCcw className="size-3.5" /> Reiniciar
          </button>
        )}
      </section>

      {/* Protocolo paso a paso */}
      {DAY1_SECTIONS.map((sec) => (
        <section key={sec.title} className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">{sec.title}</h2>
          <div className="flex flex-col gap-3">
            {sec.items.map((it, i) => (
              <div key={i} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{it.accion}</p>
                  <p className="text-xs text-muted-foreground">{it.como}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
        {DAY1_WARNING}
      </p>
    </div>
  )
}
