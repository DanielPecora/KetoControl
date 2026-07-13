"use client"

import { Dumbbell, Footprints, Bike, Flame } from "lucide-react"
import {
  PLAN_START,
  planWeek,
  PLAN_WEEKS,
  weeklyWorkoutSummaries,
  type WorkoutType,
} from "@/lib/keto-data"
import { useDaysRange } from "@/lib/use-days"
import { InfoTip } from "@/components/info-tip"
import { cn } from "@/lib/utils"

const TYPE_META: { key: WorkoutType; label: string; icon: typeof Dumbbell }[] = [
  { key: "pesas", label: "Pesas", icon: Dumbbell },
  { key: "correr", label: "Correr", icon: Footprints },
  { key: "cardio", label: "Cardio", icon: Bike },
]

type Props = { profileId: string; today: string }

export function TrainingSummary({ profileId, today }: Props) {
  const { store, ready } = useDaysRange(profileId, PLAN_START, today)
  const summaries = weeklyWorkoutSummaries(store)
  const currentWeek = Math.max(1, Math.min(PLAN_WEEKS, planWeek(today)))
  const current = summaries.find((s) => s.week === currentWeek)
  const maxMin = Math.max(1, ...summaries.map((s) => s.minutes))

  if (!ready) return null

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Dumbbell className="size-4 text-primary" /> Entrenamiento por semana
        <InfoTip label="De dónde sale este resumen" align="start">
          Se arma solo con los entrenamientos que registrás cada día en <span className="font-semibold">Hoy</span>.
          Las calorías son estimadas y sirven para ver tu volumen, no para sumarlas a tu dieta.
        </InfoTip>
      </h2>

      {summaries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-background/40 px-3 py-4 text-center text-sm text-muted-foreground">
          Todavía no registraste entrenamientos. Cargá tus pesas o salidas a correr desde{" "}
          <span className="font-semibold text-primary">Hoy</span> y acá vas a ver tu resumen.
        </p>
      ) : (
        <>
          {/* Semana actual */}
          <div className="mb-4 grid grid-cols-3 gap-2">
            <StatCell label="Sesiones" value={String(current?.sessions ?? 0)} />
            <StatCell label="Minutos" value={String(current?.minutes ?? 0)} />
            <StatCell
              label="~kcal"
              value={`~${current?.kcal ?? 0}`}
              icon={<Flame className="size-3.5 text-warning" />}
            />
          </div>
          <p className="-mt-2 mb-3 text-center text-[11px] text-muted-foreground">
            Semana {currentWeek} (actual)
          </p>

          {/* Barras por semana */}
          <ul className="flex flex-col gap-2">
            {summaries.map((s) => (
              <li key={s.week} className="flex items-center gap-2">
                <span
                  className={cn(
                    "w-12 shrink-0 text-xs font-medium tabular-nums",
                    s.week === currentWeek ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  Sem {s.week}
                </span>
                <div className="h-4 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      s.week === currentWeek ? "bg-primary" : "bg-primary/50",
                    )}
                    style={{ width: `${(s.minutes / maxMin) * 100}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">
                  {s.minutes}′
                </span>
                <div className="flex w-16 shrink-0 items-center justify-end gap-1.5">
                  {TYPE_META.map(({ key, icon: Icon, label }) =>
                    s.byType[key] > 0 ? (
                      <span
                        key={key}
                        title={`${label}: ${s.byType[key]}`}
                        className="flex items-center gap-0.5 text-[10px] tabular-nums text-muted-foreground"
                      >
                        <Icon className="size-3 text-primary" />
                        {s.byType[key]}
                      </span>
                    ) : null,
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function StatCell({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-background/50 p-2.5 text-center">
      <p className="flex items-center justify-center gap-1 text-lg font-bold tabular-nums leading-none">
        {icon}
        {value}
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">{label}</p>
    </div>
  )
}
