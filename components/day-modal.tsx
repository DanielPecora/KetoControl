"use client"

import { X } from "lucide-react"
import { MacroBar } from "@/components/macro-bar"
import {
  type DayRecord,
  TARGETS,
  EATING_WINDOWS,
  dayTotals,
  mealTotals,
  formatLargo,
  planWeek,
  planDayNumber,
} from "@/lib/keto-data"

type Props = {
  date: string
  record: DayRecord | undefined
  onClose: () => void
}

export function DayModal({ date, record, onClose }: Props) {
  const totals = dayTotals(record)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-[430px] overflow-auto rounded-t-2xl border border-border bg-card sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              Semana {planWeek(date)} · Día {planDayNumber(date)}
            </p>
            <h2 className="text-base font-bold capitalize">{formatLargo(date)}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4">
          {!record || record.meals.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Sin registro para este día.</p>
          ) : (
            <>
              <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
                <MacroBar label="Calorías" value={totals.kcal} target={TARGETS.kcal} unit=" kcal" />
                <MacroBar label="Proteína" value={totals.protein} target={TARGETS.protein} unit="g" />
                <MacroBar label="Grasa" value={totals.fat} target={TARGETS.fat} unit="g" />
                <MacroBar label="Carbs netos" value={totals.carbs} target={TARGETS.carbs} unit="g" invert />
              </div>

              {record.meals.map((meal) => {
                const t = mealTotals(meal)
                const win = EATING_WINDOWS.find((w) => w.key === meal.window)
                return (
                  <div key={meal.id} className="rounded-xl border border-border bg-background p-3">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-primary">
                      {win?.label ?? meal.window}
                    </p>
                    <ul className="space-y-0.5 text-sm">
                      {meal.items.map((it) => (
                        <li key={it.id} className="flex justify-between">
                          <span>
                            {it.name} <span className="text-muted-foreground">({it.qty}g)</span>
                          </span>
                          <span className="tabular-nums text-muted-foreground">{Math.round(it.kcal)} kcal</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1 border-t border-border/50 pt-1 text-xs tabular-nums text-muted-foreground">
                      {Math.round(t.kcal)} kcal · {Math.round(t.protein)}P · {Math.round(t.fat)}G ·{" "}
                      {Math.round(t.carbs * 10) / 10}C
                    </p>
                  </div>
                )
              })}

              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>💧 {(record.water / 1000).toFixed(1)} L</span>
                <span>👟 {record.steps.toLocaleString("es-AR")} pasos</span>
              </div>

              {record.notes && (
                <p className="rounded-lg bg-background p-3 text-sm text-muted-foreground">{record.notes}</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
