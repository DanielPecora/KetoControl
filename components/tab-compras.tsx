"use client"

import { ShoppingCart, Check, RotateCcw } from "lucide-react"
import { SHOPPING_LIST } from "@/lib/plan-data"
import { useChecklist } from "@/lib/use-checklist"
import { cn } from "@/lib/utils"

export function TabCompras({ userId }: { userId: string }) {
  const { checked, ready, toggle, reset } = useChecklist(userId, "compras")

  const total = SHOPPING_LIST.length
  const done = SHOPPING_LIST.filter((i) => checked[i.id]).length

  // agrupar por categoría conservando el orden
  const groups = SHOPPING_LIST.reduce<Record<string, typeof SHOPPING_LIST>>((acc, item) => {
    ;(acc[item.group] ??= []).push(item)
    return acc
  }, {})

  if (!ready) return <div className="p-4 text-sm text-muted-foreground">Cargando…</div>

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <ShoppingCart className="size-5 text-primary" /> Lista de compras
        </h1>
        <p className="text-sm text-muted-foreground">Compra semanal del plan keto</p>
      </header>

      {/* Progreso */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Comprado</span>
          <span className="text-sm font-semibold tabular-nums">
            {done} / {total}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-success transition-all"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
        {done > 0 && (
          <button
            onClick={reset}
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"
          >
            <RotateCcw className="size-3.5" /> Reiniciar lista
          </button>
        )}
      </section>

      {/* Grupos */}
      {Object.entries(groups).map(([group, items]) => (
        <section key={group} className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">{group}</h2>
          {items.map((item) => {
            const isDone = !!checked[item.id]
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border bg-card p-3 text-left transition-colors",
                  isDone ? "border-success/40 opacity-60" : "border-border hover:border-primary/50",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                    isDone ? "border-success bg-success text-background" : "border-input bg-background",
                  )}
                >
                  {isDone && <Check className="size-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={cn("text-sm font-medium", isDone && "line-through")}>{item.name}</span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">{item.qty}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.para}</p>
                </div>
              </button>
            )
          })}
        </section>
      ))}
    </div>
  )
}
