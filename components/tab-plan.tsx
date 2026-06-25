"use client"

import { useState } from "react"
import { Flag } from "lucide-react"
import { DayModal } from "@/components/day-modal"
import {
  type Store,
  TARGETS,
  PLAN_START,
  PLAN_WEEKS,
  PLAN_DAYS,
  DIAS_SEMANA,
  dayTotals,
  planCellDate,
  planDayIndex,
  planWeek,
  planDayNumber,
} from "@/lib/keto-data"
import { useDaysRange } from "@/lib/use-days"
import { cn } from "@/lib/utils"

type Props = { userId: string; today: string }

const MILESTONES = [4, 8, 12]

function cellColor(store: Store, date: string, todayIdx: number): string {
  const idx = planDayIndex(date)
  if (idx > todayIdx) return "bg-muted/40" // futuro
  const rec = store[date]
  if (!rec || rec.meals.length === 0) return "bg-muted" // sin registro
  const carbs = dayTotals(rec).carbs
  if (carbs <= 25) return "bg-success"
  if (carbs <= 35) return "bg-warning"
  return "bg-destructive"
}

export function TabPlan({ userId, today }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const { store, ready } = useDaysRange(userId, PLAN_START, planCellDate(PLAN_WEEKS, 6))
  const todayIdx = planDayIndex(today)
  const currentWeek = planWeek(today)

  // estadísticas globales
  const loggedDates = Object.keys(store).filter((d) => {
    const idx = planDayIndex(d)
    return idx >= 0 && idx < PLAN_DAYS && store[d].meals.length > 0
  })
  const daysDone = loggedDates.length
  const onTarget = loggedDates.filter((d) => dayTotals(store[d]).carbs <= TARGETS.carbs).length
  const adherencia = daysDone ? Math.round((onTarget / daysDone) * 100) : 0
  const avgCarbs = daysDone
    ? Math.round((loggedDates.reduce((s, d) => s + dayTotals(store[d]).carbs, 0) / daysDone) * 10) / 10
    : 0

  if (!ready) return <div className="p-4 text-sm text-muted-foreground">Cargando calendario…</div>

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="text-lg font-bold">Plan 12 Semanas</h1>
        <p className="text-sm text-muted-foreground">Carbs netos por día · inicio 24/06/2026</p>
      </header>

      {/* Resumen */}
      <section className="grid grid-cols-2 gap-3">
        <Stat label="Semana actual" value={`${currentWeek} / ${PLAN_WEEKS}`} />
        <Stat label="Días completados" value={`${daysDone} / ${PLAN_DAYS}`} />
        <Stat label="Adherencia general" value={`${adherencia}%`} accent />
        <Stat label="Carbs prom./día" value={`${avgCarbs} g`} />
      </section>

      {/* Heatmap */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 grid grid-cols-[2rem_repeat(7,1fr)] gap-1.5 text-center text-[10px] text-muted-foreground">
          <span />
          {DIAS_SEMANA.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: PLAN_WEEKS }, (_, w) => {
            const weekNum = w + 1
            const isMilestone = MILESTONES.includes(weekNum)
            return (
              <div key={weekNum} className="grid grid-cols-[2rem_repeat(7,1fr)] items-center gap-1.5">
                <span className="flex items-center gap-0.5 text-[10px] font-medium text-muted-foreground">
                  S{weekNum}
                  {isMilestone && <Flag className="size-2.5 text-accent" />}
                </span>
                {Array.from({ length: 7 }, (_, col) => {
                  const date = planCellDate(weekNum, col)
                  const idx = planDayIndex(date)
                  const isFuture = idx > todayIdx
                  const isToday = date === today
                  return (
                    <button
                      key={col}
                      disabled={isFuture}
                      onClick={() => setSelected(date)}
                      aria-label={`Día ${planDayNumber(date)}`}
                      className={cn(
                        "aspect-square rounded-md transition-all",
                        cellColor(store, date, todayIdx),
                        isToday && "ring-2 ring-foreground ring-offset-1 ring-offset-card",
                        !isFuture && "hover:scale-110 cursor-pointer",
                      )}
                    />
                  )
                })}
              </div>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          <Legend cls="bg-success" txt="≤25g" />
          <Legend cls="bg-warning" txt="26–35g" />
          <Legend cls="bg-destructive" txt=">35g" />
          <Legend cls="bg-muted" txt="sin registro" />
          <Legend cls="bg-muted/40" txt="futuro" />
        </div>
      </section>

      {/* Hitos */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Hitos del plan</h2>
        <div className="flex flex-col gap-2">
          {MILESTONES.map((m) => {
            const reached = currentWeek > m || (currentWeek === m && true)
            return (
              <div
                key={m}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2 text-sm",
                  reached ? "border-accent/40 bg-accent/10 text-foreground" : "border-border text-muted-foreground",
                )}
              >
                <Flag className={cn("size-4", reached ? "text-accent" : "text-muted-foreground")} />
                <span>
                  Semana {m} —{" "}
                  {m === 4 ? "ajuste de magnesio a 1 comprimido" : m === 8 ? "control de mitad de plan" : "fin del plan"}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {selected && <DayModal date={selected} record={store[selected]} onClose={() => setSelected(null)} />}
    </div>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-xl font-bold tabular-nums", accent ? "text-success" : "text-foreground")}>{value}</p>
    </div>
  )
}

function Legend({ cls, txt }: { cls: string; txt: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded", cls)} /> {txt}
    </span>
  )
}
