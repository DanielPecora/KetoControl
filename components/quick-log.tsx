"use client"

import { Zap } from "lucide-react"
import { type QuickFood } from "@/lib/use-daily-insights"

type Props = {
  foods: QuickFood[]
  onAdd: (f: QuickFood) => void
}

// Barra de carga rápida: un toque agrega un alimento frecuente a hoy.
export function QuickLog({ foods, onAdd }: Props) {
  if (foods.length === 0) return null
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        <Zap className="size-4 text-primary" /> Rápido · tocá para sumar a hoy
      </h2>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {foods.map((f) => (
          <button
            key={f.name}
            onClick={() => onAdd(f)}
            className="flex shrink-0 flex-col items-start gap-0.5 rounded-xl border border-border bg-card px-3 py-2 text-left transition-colors hover:border-primary/50 active:scale-95"
          >
            <span className="max-w-32 truncate text-sm font-medium">{f.name}</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {f.qty > 0 ? `${f.qty}g · ` : ""}
              {Math.round(f.kcal)} kcal
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
