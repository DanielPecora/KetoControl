"use client"

import {
  TARGETS,
  DIAS_SEMANA,
  dayTotals,
  emptyTotals,
  mondayOf,
  weekDates,
  formatCorto,
  statusColor,
  planDayIndex,
  PLAN_DAYS,
} from "@/lib/keto-data"
import { useDaysRange } from "@/lib/use-days"
import { cn } from "@/lib/utils"

type Props = { userId: string; today: string; onPickDay: (date: string) => void }

const TEXT_COLOR: Record<string, string> = {
  verde: "text-success",
  amarillo: "text-warning",
  rojo: "text-destructive",
}

export function TabSemana({ userId, today, onPickDay }: Props) {
  const monday = mondayOf(today)
  const dates = weekDates(monday)
  const { store, ready } = useDaysRange(userId, dates[0], dates[6])

  const week = dates.map((d) => ({ date: d, totals: dayTotals(store[d]) }))

  const weekTotal = week.reduce((acc, d) => {
    acc.kcal += d.totals.kcal
    acc.protein += d.totals.protein
    acc.fat += d.totals.fat
    acc.carbs += d.totals.carbs
    return acc
  }, emptyTotals())

  // adherencia: días con datos dentro del plan que cumplen carbs <= objetivo
  const loggedDays = week.filter((d) => {
    const idx = planDayIndex(d.date)
    return store[d.date] && idx >= 0 && idx < PLAN_DAYS
  })
  const onTarget = loggedDays.filter((d) => d.totals.carbs <= TARGETS.carbs).length
  const adherencia = loggedDays.length ? Math.round((onTarget / loggedDays.length) * 100) : 0

  if (!ready) return <div className="p-4 text-sm text-muted-foreground">Cargando semana…</div>

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="text-lg font-bold">Semana actual</h1>
        <p className="text-sm text-muted-foreground">
          {formatCorto(dates[0])} – {formatCorto(dates[6])}
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Adherencia semanal</span>
          <span
            className={cn(
              "text-2xl font-bold tabular-nums",
              adherencia >= 80 ? "text-success" : adherencia >= 50 ? "text-warning" : "text-destructive",
            )}
          >
            {adherencia}%
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-success transition-all" style={{ width: `${adherencia}%` }} />
        </div>
      </section>

      <section className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="p-2 text-left font-medium">Día</th>
              <th className="p-2 text-right font-medium">Kcal</th>
              <th className="p-2 text-right font-medium">Prot</th>
              <th className="p-2 text-right font-medium">Grasa</th>
              <th className="p-2 text-right font-medium">Carbs</th>
              <th className="p-2 text-right font-medium">Pasos</th>
              <th className="p-2 text-right font-medium">Agua</th>
            </tr>
          </thead>
          <tbody>
            {week.map((d, i) => {
              const rec = store[d.date]
              const isToday = d.date === today
              return (
                <tr
                  key={d.date}
                  onClick={() => onPickDay(d.date)}
                  className={cn(
                    "cursor-pointer border-b border-border/50 tabular-nums hover:bg-muted/50",
                    isToday && "bg-primary/10",
                  )}
                >
                  <td className="p-2 text-left">
                    <span className="font-medium">{DIAS_SEMANA[i]}</span>{" "}
                    <span className="text-muted-foreground">{formatCorto(d.date)}</span>
                  </td>
                  {rec ? (
                    <>
                      <td className={cn("p-2 text-right", TEXT_COLOR[statusColor(d.totals.kcal, TARGETS.kcal)])}>
                        {Math.round(d.totals.kcal)}
                      </td>
                      <td className={cn("p-2 text-right", TEXT_COLOR[statusColor(d.totals.protein, TARGETS.protein)])}>
                        {Math.round(d.totals.protein)}
                      </td>
                      <td className={cn("p-2 text-right", TEXT_COLOR[statusColor(d.totals.fat, TARGETS.fat)])}>
                        {Math.round(d.totals.fat)}
                      </td>
                      <td
                        className={cn(
                          "p-2 text-right",
                          TEXT_COLOR[statusColor(d.totals.carbs, TARGETS.carbs, true)],
                        )}
                      >
                        {Math.round(d.totals.carbs * 10) / 10}
                      </td>
                      <td className="p-2 text-right text-muted-foreground">{rec.steps || "—"}</td>
                      <td className="p-2 text-right text-muted-foreground">
                        {rec.water ? (rec.water / 1000).toFixed(1) : "—"}
                      </td>
                    </>
                  ) : (
                    <td colSpan={6} className="p-2 text-center text-muted-foreground">
                      sin registro
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="bg-muted font-semibold tabular-nums">
              <td className="p-2 text-left">Total</td>
              <td className="p-2 text-right">{Math.round(weekTotal.kcal)}</td>
              <td className="p-2 text-right">{Math.round(weekTotal.protein)}</td>
              <td className="p-2 text-right">{Math.round(weekTotal.fat)}</td>
              <td className="p-2 text-right">{Math.round(weekTotal.carbs * 10) / 10}</td>
              <td className="p-2 text-right text-muted-foreground" colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </section>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-success" /> En objetivo
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-warning" /> Leve desvío
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-destructive" /> Desvío alto
        </span>
      </div>
    </div>
  )
}
