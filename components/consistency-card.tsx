"use client"

import { Gauge } from "lucide-react"
import { type DayRecord } from "@/lib/keto-data"
import { dayConsistency, type ConsistencyTargets } from "@/lib/consistency"
import { InfoTip } from "@/components/info-tip"
import { cn } from "@/lib/utils"

type Props = {
  record: DayRecord
  targets: ConsistencyTargets
  hasData: boolean // si el día no tiene comidas, no mostramos puntaje
}

function toneFor(score: number): { text: string; bar: string; ring: string } {
  if (score >= 80) return { text: "text-success", bar: "bg-success", ring: "text-success" }
  if (score >= 50) return { text: "text-warning", bar: "bg-warning", ring: "text-warning" }
  return { text: "text-destructive", bar: "bg-destructive", ring: "text-destructive" }
}

export function ConsistencyCard({ record, targets, hasData }: Props) {
  if (!hasData) return null

  const { score, parts } = dayConsistency(record, targets)
  const tone = toneFor(score)
  // anillo circular con el puntaje
  const R = 26
  const C = 2 * Math.PI * R
  const dash = (score / 100) * C

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Gauge className="size-4 text-primary" /> Consistencia de hoy
        <InfoTip label="Cómo se calcula la consistencia" align="start">
          Un solo número (0-100) que combina todo tu plan del día. Cada parámetro aporta hasta sus
          puntos (a la derecha): <span className="font-semibold">Cetosis 40</span> (el pilar);
          Proteína, Calorías, Agua, Pasos y Suplementos, 12 cada uno. Los puntos que ves suman
          exactamente tu total.
        </InfoTip>
      </h2>

      <div className="flex items-center gap-4">
        {/* anillo con el puntaje */}
        <div className="relative shrink-0">
          <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
            <circle cx="36" cy="36" r={R} fill="none" strokeWidth="7" className="stroke-muted" />
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${C}`}
              className={cn("stroke-current transition-all", tone.ring)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn("text-xl font-bold tabular-nums leading-none", tone.text)}>{score}</span>
            <span className="text-[9px] text-muted-foreground">de 100</span>
          </div>
        </div>

        {/* desglose por parámetro */}
        <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
          {parts.map((p) => (
            <li key={p.key} className="flex items-center gap-2">
              <span
                className={cn(
                  "w-20 shrink-0 truncate text-xs",
                  p.key === "cetosis" ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {p.label}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full", toneFor(Math.round(p.score * 100)).bar)}
                  style={{ width: `${Math.round(p.score * 100)}%` }}
                />
              </div>
              <span className="w-11 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground">
                <span className="font-semibold text-foreground">{p.points}</span>/{p.maxPoints} pts
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
