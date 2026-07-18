"use client"

import { useState } from "react"
import { Activity, TrendingDown, Flame, Beef, Wheat, Footprints, Scale, CheckCircle2, AlertTriangle, Moon } from "lucide-react"
import {
  type DayRecord,
  dayTotals,
  planWeek,
  PLAN_START,
  addDays,
} from "@/lib/keto-data"
import { type PlanData } from "@/lib/plan-defaults"
import { useDaysRange } from "@/lib/use-days"
import { useProgress } from "@/lib/use-progress"
import { cn } from "@/lib/utils"

type Props = { userId: string; today: string; plan: PlanData }

type PeriodKey = "7" | "14" | "30" | "all"
const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "7", label: "7 días" },
  { key: "14", label: "14 días" },
  { key: "30", label: "30 días" },
  { key: "all", label: "Todo" },
]

function num(v: string | number | undefined, fallback = 0): number {
  const x = Number(String(v ?? "").replace(",", "."))
  return Number.isFinite(x) && x > 0 ? x : fallback
}

function fmt(n: number, decimals = 0): string {
  return n.toFixed(decimals).replace(".", ",")
}

// factor de actividad estimado según pasos promedio (conservador: solo caminata)
function activityFactor(avgSteps: number): number {
  if (avgSteps < 5000) return 1.25
  if (avgSteps < 7500) return 1.35
  if (avgSteps < 10000) return 1.45
  return 1.55
}

type DayStat = {
  date: string
  kcal: number
  protein: number
  fat: number
  carbs: number
  steps: number
  weight: number
}

export function TabAnalisis({ userId, today, plan }: Props) {
  const { store, ready: daysReady } = useDaysRange(userId, PLAN_START, today)
  const { entries, ready: progReady } = useProgress(userId)
  const [period, setPeriod] = useState<PeriodKey>("all")

  const targets = plan.targets
  const profile = plan.profile

  // todos los días con registro, ordenados
  const allStats: DayStat[] = Object.entries(store)
    .map(([date, rec]) => {
      const r = rec as DayRecord
      const t = dayTotals(r)
      return { date, kcal: t.kcal, protein: t.protein, fat: t.fat, carbs: t.carbs, steps: r.steps || 0, weight: r.weight || 0 }
    })
    .sort((a, b) => a.date.localeCompare(b.date))

  // recorte por período (últimos N días, o todo); no contamos días previos al primer registro
  const firstRecord = allStats[0]?.date ?? today
  const periodDays = period === "all" ? null : parseInt(period, 10)
  const rawCutoff = periodDays ? addDays(today, -(periodDays - 1)) : PLAN_START
  const cutoff = rawCutoff > firstRecord ? rawCutoff : firstRecord

  // stat de un día; si no hay registro, cuenta como día sin comer (0 kcal = ayuno)
  const statFor = (date: string): DayStat => {
    const r = store[date] as DayRecord | undefined
    if (!r) return { date, kcal: 0, protein: 0, fat: 0, carbs: 0, steps: 0, weight: 0 }
    const t = dayTotals(r)
    return { date, kcal: t.kcal, protein: t.protein, fat: t.fat, carbs: t.carbs, steps: r.steps || 0, weight: r.weight || 0 }
  }

  // TODOS los días del calendario en el período: los días sin comida cuentan como 0 kcal (ayuno).
  // No contamos "hoy" como ayuno si todavía no hay registro.
  const endDate = store[today] ? today : addDays(today, -1)
  const stats: DayStat[] = []
  for (let d = cutoff; d <= endDate; d = addDays(d, 1)) stats.push(statFor(d))

  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

  // Días que comió vs. días de ayuno (0 kcal). Los ayunos cuentan en el promedio de calorías.
  const eaten = stats.filter((s) => s.kcal > 0)
  const fastDays = stats.filter((s) => s.kcal === 0).length
  const withSteps = stats.filter((s) => s.steps > 0)

  // Calorías: promedio de TODOS los días (incluye ayunos). Macros: de los días que comió.
  const avgKcal = avg(stats.map((s) => s.kcal))
  const avgProtein = avg(eaten.map((s) => s.protein))
  const avgFat = avg(eaten.map((s) => s.fat))
  const avgCarbs = avg(eaten.map((s) => s.carbs))
  const avgSteps = avg(withSteps.map((s) => s.steps))
  const daysOverCarbs = eaten.filter((s) => s.carbs > 30).length
  const kcalValues = eaten.map((s) => s.kcal)
  const kcalSpread = kcalValues.length ? Math.max(...kcalValues) - Math.min(...kcalValues) : 0
  // ayuno: promedio en días que comés (control) + frecuencia de ayuno
  const avgEatenKcal = eaten.length ? avg(eaten.map((s) => s.kcal)) : 0
  const fastPerWeek = stats.length ? (fastDays / stats.length) * 7 : 0

  // ---- peso: pesaje diario (DayRecord.weight) con fallback a evolución semanal ----
  const dailyWeights = stats.filter((s) => s.weight > 0).map((s) => ({ label: `${s.date.slice(8, 10)}/${s.date.slice(5, 7)}`, kg: s.weight, date: s.date }))
  const weeklyWeights = entries
    .filter((e) => e.weight > 0 && e.date >= cutoff && e.date <= today)
    .sort((a, b) => a.week - b.week)
    .map((e) => ({ label: `S${e.week}`, kg: e.weight, date: e.date }))
  const weightSeries = dailyWeights.length >= 2 ? dailyWeights : weeklyWeights

  // promedio de los últimos 7 días de pesaje diario (métrica recomendada)
  const last7Cut = addDays(today, -6)
  const last7Weights = allStats.filter((s) => s.weight > 0 && s.date >= last7Cut).map((s) => s.weight)
  const sevenDayAvg = last7Weights.length ? avg(last7Weights) : null

  const allWeightsForCalc = allStats.filter((s) => s.weight > 0)
  const latestWeight =
    allWeightsForCalc.length > 0
      ? allWeightsForCalc[allWeightsForCalc.length - 1].weight
      : (entries.filter((e) => e.weight > 0).sort((a, b) => a.week - b.week).slice(-1)[0]?.weight ?? num(profile.peso, 0))
  const firstWeight =
    allWeightsForCalc.length > 0
      ? allWeightsForCalc[0].weight
      : (entries.filter((e) => e.weight > 0).sort((a, b) => a.week - b.week)[0]?.weight ?? latestWeight)
  const totalDiff = latestWeight - firstWeight

  // ---- balance energético estimado (Mifflin-St Jeor, asume varón) ----
  const weightForCalc = latestWeight || num(profile.peso, 80)
  const heightM = num(profile.altura, 1.75)
  const heightCm = heightM > 3 ? heightM : heightM * 100
  const age = num(profile.edad, 30)
  const bmr = 10 * weightForCalc + 6.25 * heightCm - 5 * age + 5
  const factor = activityFactor(avgSteps)
  const tdee = bmr * factor
  const deficit = tdee - avgKcal
  const weeklyFat = (deficit * 7) / 7700

  // ---- lecturas dinámicas ----
  const reads: { tone: "good" | "warn"; text: string }[] = []
  if (eaten.length > 0) {
    if (avgProtein >= targets.protein * 0.85)
      reads.push({ tone: "good", text: `Proteína impecable (${fmt(avgProtein)} g en los días que comés): protegés músculo y controlás el hambre.` })
    else
      reads.push({ tone: "warn", text: `Proteína baja (${fmt(avgProtein)} g vs objetivo ${targets.protein}): subila para no perder músculo.` })

    if (avgCarbs <= 30)
      reads.push({ tone: "good", text: `Carbos netos en cetosis (${fmt(avgCarbs, 1)} g promedio).${daysOverCarbs > 0 ? ` Ojo: ${daysOverCarbs} día(s) por encima de 30 g.` : ""}` })
    else
      reads.push({ tone: "warn", text: `Carbos netos altos (${fmt(avgCarbs, 1)} g promedio): puede estar sacándote de cetosis.` })
  }

  if (fastDays > 0) {
    reads.push({
      tone: "good",
      text: `${fastDays} día(s) de ayuno (${fmt(fastPerWeek, 1)}/semana): bajan tu promedio real y empujan el déficit. En los días que comés, priorizá la proteína para no perder músculo.`,
    })
    if (fastPerWeek >= 2 && avgEatenKcal > 0 && avgEatenKcal < tdee - 600)
      reads.push({
        tone: "warn",
        text: `Ojo: combinás ayunos frecuentes con días de comida bastante por debajo de tu gasto (${fmt(avgEatenKcal)} vs ${fmt(tdee)} kcal). Es un déficit muy agresivo — dejá algún día de comida cerca del mantenimiento para no frenar el metabolismo.`,
      })
  }

  if (kcalSpread > 1000)
    reads.push({ tone: "warn", text: `Variación grande entre tus días que comés (${fmt(kcalSpread)} kcal de diferencia). Comé más parejo: el mismo promedio parejo rinde más que a los saltos.` })

  if (avgSteps < targets.steps * 0.9 && withSteps.length > 0)
    reads.push({ tone: "warn", text: `Pasos por debajo del objetivo (~${fmt(avgSteps)} vs ${targets.steps}). Subir los pasos agranda el déficit sin castigar la comida.` })

  if (dailyWeights.length < 3)
    reads.push({ tone: "warn", text: `Pocos pesajes diarios: pesate todos los días en ayunas desde Evolución. El promedio de 7 días es la métrica que no miente.` })

  if (deficit > 300 && weightSeries.length >= 2 && weightSeries[weightSeries.length - 1].kg - weightSeries[0].kg > -0.5)
    reads.push({ tone: "warn", text: `En el papel tenés déficit, pero el peso viene plano. Suele ser retención de agua o medir muy salteado, no falta de esfuerzo. Cuidá hidratación y pesate diario.` })

  return (
    <div className="flex flex-col gap-4 p-4">
      <Header />

      {/* Filtro de período */}
      <div className="flex gap-1.5 rounded-xl border border-border bg-card p-1">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={cn(
              "flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors",
              period === p.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
            aria-pressed={period === p.key}
          >
            {p.label}
          </button>
        ))}
      </div>

      {!daysReady || !progReady ? (
        <p className="p-4 text-center text-sm text-muted-foreground">Calculando tu análisis…</p>
      ) : stats.length === 0 ? (
        <p className="px-2 py-6 text-center text-sm text-muted-foreground">
          No hay registros en este período. Probá con “Todo” o registrá algunos días desde “Hoy”.
        </p>
      ) : (
        <>
          {/* Veredicto */}
          <section className="rounded-xl border border-border bg-gradient-to-br from-primary/15 to-card p-4">
            <p className="text-sm leading-relaxed">
              Comés un promedio de <b className="tabular-nums">{fmt(avgKcal)} kcal/día</b>
              {fastDays > 0 ? ` (contando ${fastDays} día(s) de ayuno)` : ""} y tu gasto estimado ronda las{" "}
              <b className="tabular-nums">{fmt(tdee)}</b>.{" "}
              {deficit > 200 ? (
                <>Eso es un déficit de <b className="tabular-nums text-success">{fmt(deficit)} kcal/día</b>.</>
              ) : (
                <>Estás comiendo cerca de tu mantenimiento: el déficit real es chico.</>
              )}{" "}
              La balanza es la que manda — pesate diario y mirá el promedio de 7 días.
            </p>
          </section>

          {/* KPIs */}
          <section className="grid grid-cols-2 gap-3">
            <StatTile icon={Flame} label="Calorías / día" value={fmt(avgKcal)} unit="kcal" note={`obj. ${targets.kcal}`} tone={avgKcal <= targets.kcal ? "muted" : "warning"} />
            <StatTile icon={Beef} label="Proteína (al comer)" value={eaten.length ? fmt(avgProtein) : "—"} unit="g" note={eaten.length && avgProtein >= targets.protein * 0.85 ? "excelente" : `obj. ${targets.protein}`} tone={eaten.length && avgProtein >= targets.protein * 0.85 ? "success" : "warning"} />
            <StatTile icon={Wheat} label="Carbos netos" value={eaten.length ? fmt(avgCarbs, 1) : "—"} unit="g" note={eaten.length && avgCarbs <= 30 ? "en cetosis" : "alto"} tone={eaten.length && avgCarbs <= 30 ? "success" : "warning"} />
            <StatTile icon={Footprints} label="Pasos / día" value={withSteps.length ? fmt(avgSteps) : "—"} unit="" note={`obj. ${targets.steps}`} tone={withSteps.length && avgSteps >= targets.steps * 0.9 ? "success" : "warning"} />
            <StatTile icon={Scale} label="Peso actual" value={latestWeight ? fmt(latestWeight, 1) : "—"} unit="kg" note={sevenDayAvg ? `prom. 7d ${fmt(sevenDayAvg, 1)}` : `${totalDiff <= 0 ? "" : "+"}${fmt(totalDiff, 1)} kg total`} tone={totalDiff < 0 ? "success" : "muted"} />
            <StatTile icon={fastDays > 0 ? Moon : TrendingDown} label="Días" value={String(stats.length)} unit="" note={`${eaten.length} comió · ${fastDays} ayuno`} tone="muted" />
          </section>

          {/* Gráfico de peso */}
          {weightSeries.length >= 2 && (
            <WeightMini points={weightSeries} title={dailyWeights.length >= 2 ? "Peso diario (kg)" : "Peso semana a semana (kg)"} />
          )}

          {/* Gráfico de calorías por día */}
          {eaten.length >= 1 && <KcalChart days={stats} tdee={tdee} target={targets.kcal} />}

          {/* Balance energético */}
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Balance energético (estimado)</h2>
            <dl className="flex flex-col gap-2 text-sm">
              <Row label="Metabolismo basal (BMR)" value={`${fmt(bmr)} kcal`} />
              <Row label={`Gasto total est. (×${fmt(factor, 2)})`} value={`${fmt(tdee)} kcal/día`} />
              <Row label="Ingesta promedio (todos los días)" value={`${fmt(avgKcal)} kcal/día`} />
              {fastDays > 0 && eaten.length > 0 && (
                <Row label="Promedio en días que comés" value={`${fmt(avgEatenKcal)} kcal`} muted />
              )}
              <div className="my-1 border-t border-border" />
              <Row label="Déficit estimado" value={`${deficit >= 0 ? "" : "+"}${fmt(deficit)} kcal/día`} strong tone={deficit >= 300 ? "success" : "warning"} />
              <Row label="Grasa/semana esperada" value={`~${fmt(Math.abs(weeklyFat), 2)} kg`} muted />
            </dl>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Estimación con Mifflin-St Jeor ({fmt(weightForCalc, 1)} kg · {fmt(heightCm)} cm · {fmt(age)} a · asume varón)
              × factor por pasos. Calorías = promedio de todos los días (incluye ayunos); proteína y carbos = días que comiste.
              Tu mantenimiento real es donde el peso se queda quieto.
            </p>
          </section>

          {/* Qué dicen tus datos */}
          {reads.length > 0 && (
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Qué dicen tus datos</h2>
              <ul className="flex flex-col gap-3">
                {reads.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    {r.tone === "good" ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                    )}
                    <span className="leading-snug">{r.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function Header() {
  return (
    <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
      <h1 className="flex items-center gap-2 text-lg font-bold">
        <Activity className="size-5 text-primary" /> Análisis
      </h1>
      <p className="text-sm text-muted-foreground">Tu diagnóstico automático, calculado con tus datos</p>
    </header>
  )
}

function StatTile({
  icon: Icon,
  label,
  value,
  unit,
  note,
  tone = "muted",
}: {
  icon: typeof Flame
  label: string
  value: string
  unit: string
  note: string
  tone?: "success" | "warning" | "muted"
}) {
  const noteColor = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-muted-foreground"
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </p>
      <p className="mt-1 flex items-baseline gap-1 font-bold tabular-nums">
        <span className="text-2xl">{value}</span>
        {unit && <span className="text-xs font-medium text-muted-foreground">{unit}</span>}
      </p>
      <p className={cn("mt-0.5 text-[11px] font-medium tabular-nums", noteColor)}>{note}</p>
    </div>
  )
}

function Row({
  label,
  value,
  strong,
  muted,
  tone,
}: {
  label: string
  value: string
  strong?: boolean
  muted?: boolean
  tone?: "success" | "warning"
}) {
  const valueColor = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : muted ? "text-muted-foreground" : "text-foreground"
  return (
    <div className="flex items-center justify-between">
      <dt className={cn("text-muted-foreground", strong && "font-medium text-foreground")}>{label}</dt>
      <dd className={cn("tabular-nums", strong ? "text-base font-bold" : "text-sm", valueColor)}>{value}</dd>
    </div>
  )
}

// Gráfico de línea (SVG) — peso diario o semanal
function WeightMini({ points, title }: { points: { label: string; kg: number }[]; title: string }) {
  const W = 340
  const H = 130
  const pad = { top: 16, right: 14, bottom: 22, left: 32 }
  const kgs = points.map((p) => p.kg)
  const min = Math.min(...kgs)
  const max = Math.max(...kgs)
  const range = max - min || 1
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom
  const labelEvery = Math.max(1, Math.round(points.length / 6))

  const pts = points.map((p, i) => {
    const x = pad.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW)
    const y = pad.top + innerH - ((p.kg - min) / range) * innerH
    return { x, y, p }
  })
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{title}</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Evolución del peso">
        <text x={pad.left - 4} y={pad.top + 4} textAnchor="end" className="fill-muted-foreground text-[9px]">
          {fmt(max, 1)}
        </text>
        <text x={pad.left - 4} y={pad.top + innerH} textAnchor="end" className="fill-muted-foreground text-[9px]">
          {fmt(min, 1)}
        </text>
        <path
          d={`${path} L ${pts[pts.length - 1].x.toFixed(1)} ${pad.top + innerH} L ${pts[0].x.toFixed(1)} ${pad.top + innerH} Z`}
          className="fill-primary/15"
        />
        <path d={path} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r={3} className="fill-primary" />
            {i % labelEvery === 0 && (
              <text x={pt.x} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[8px]">
                {pt.p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </section>
  )
}

// Gráfico de calorías por día (barras) con línea de mantenimiento y objetivo
function KcalChart({ days, tdee, target }: { days: DayStat[]; tdee: number; target: number }) {
  const W = 340
  const H = 170
  const pad = { top: 12, right: 10, bottom: 22, left: 30 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom
  const maxVal = Math.max(3000, tdee + 200, ...days.map((d) => d.kcal))
  const y = (v: number) => pad.top + innerH - (v / maxVal) * innerH
  const n = days.length
  const slot = innerW / n
  const bw = Math.max(2, slot * 0.7)
  const labelEvery = Math.max(1, Math.round(n / 5))

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-1 text-sm font-semibold text-muted-foreground">Calorías por día vs. gasto</h2>
      <p className="mb-2 text-[11px] text-muted-foreground">
        Cada barra es un día (los ayunos quedan en blanco). Línea llena = mantenimiento estimado; punteada = objetivo.
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Calorías por día">
        {[0, 1000, 2000, 3000].filter((g) => g <= maxVal).map((g) => (
          <g key={g}>
            <line x1={pad.left} y1={y(g)} x2={W - pad.right} y2={y(g)} className="stroke-border" strokeWidth={1} />
            <text x={pad.left - 4} y={y(g) + 3} textAnchor="end" className="fill-muted-foreground text-[8px]">
              {g === 0 ? "0" : `${g / 1000}k`}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          if (d.kcal <= 0) return null
          const x = pad.left + i * slot + (slot - bw) / 2
          const h = pad.top + innerH - y(d.kcal)
          const over = d.kcal >= 2400
          return (
            <g key={d.date}>
              <rect x={x} y={y(d.kcal)} width={bw} height={h} rx={1.5} className={over ? "fill-warning/80" : "fill-primary/80"} />
              {i % labelEvery === 0 && (
                <text x={x + bw / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[7px]">
                  {d.date.slice(8, 10)}/{d.date.slice(5, 7)}
                </text>
              )}
            </g>
          )
        })}
        <line x1={pad.left} y1={y(tdee)} x2={W - pad.right} y2={y(tdee)} className="stroke-warning" strokeWidth={1.5} />
        <line x1={pad.left} y1={y(target)} x2={W - pad.right} y2={y(target)} className="stroke-muted-foreground" strokeWidth={1.5} strokeDasharray="4 3" />
      </svg>
    </section>
  )
}
