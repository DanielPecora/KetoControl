"use client"

import { useState } from "react"
import { Dumbbell, Footprints, Bike, Plus, Trash2, Flame, X } from "lucide-react"
import {
  type Workout,
  type WorkoutType,
  type WorkoutIntensity,
  WORKOUT_TYPES,
  WORKOUT_INTENSITIES,
  estimateWorkoutKcal,
  uid,
} from "@/lib/keto-data"
import { PortionStepper } from "@/components/portion-stepper"
import { InfoTip } from "@/components/info-tip"
import { cn } from "@/lib/utils"

const TYPE_ICON: Record<WorkoutType, typeof Dumbbell> = {
  pesas: Dumbbell,
  correr: Footprints,
  cardio: Bike,
}

const INTENSITY_LABEL: Record<WorkoutIntensity, string> = {
  suave: "Suave",
  moderado: "Moderado",
  intenso: "Intenso",
}

type Props = {
  workouts: Workout[]
  weightKg: number // peso actual, para estimar el gasto
  onChange: (updater: (list: Workout[]) => Workout[]) => void
}

export function WorkoutLog({ workouts, weightKg, onChange }: Props) {
  const [adding, setAdding] = useState(false)
  const [type, setType] = useState<WorkoutType>("pesas")
  const [intensity, setIntensity] = useState<WorkoutIntensity>("intenso")
  const [minutes, setMinutes] = useState(60)
  const [note, setNote] = useState("")

  const totalKcal = workouts.reduce((s, w) => s + (w.kcal || 0), 0)
  const totalMin = workouts.reduce((s, w) => s + (w.minutes || 0), 0)
  const preview = estimateWorkoutKcal(type, intensity, minutes, weightKg)

  function resetForm() {
    setType("pesas")
    setIntensity("intenso")
    setMinutes(60)
    setNote("")
  }

  function save() {
    if (minutes <= 0) return
    const w: Workout = {
      id: uid(),
      type,
      intensity,
      minutes,
      kcal: estimateWorkoutKcal(type, intensity, minutes, weightKg),
      note: note.trim() || undefined,
    }
    onChange((list) => [...list, w])
    resetForm()
    setAdding(false)
  }

  function remove(id: string) {
    onChange((list) => list.filter((w) => w.id !== id))
  }

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Dumbbell className="size-4 text-primary" /> Entrenamiento
          <InfoTip label="Cómo funciona el entrenamiento" align="start">
            Registrá tus pesas y salidas a correr. El gasto de calorías es una{" "}
            <span className="font-semibold">estimación</span> (según tipo, intensidad, minutos y tu
            peso) y <span className="font-semibold">no se suma</span> a tu presupuesto del día, para
            cuidar el déficit.
          </InfoTip>
        </h2>
        {workouts.length > 0 && (
          <span className="flex items-center gap-1 text-sm tabular-nums text-muted-foreground">
            <Flame className="size-4 text-warning" />
            <span className="font-semibold text-foreground">~{totalKcal}</span> kcal · {totalMin} min
          </span>
        )}
      </div>

      {/* lista de entrenamientos del día */}
      {workouts.length > 0 && (
        <ul className="mb-3 flex flex-col gap-2">
          {workouts.map((w) => {
            const Icon = TYPE_ICON[w.type]
            const meta = WORKOUT_TYPES.find((t) => t.key === w.type)
            return (
              <li
                key={w.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2"
              >
                <Icon className="size-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {meta?.label ?? w.type} · {w.minutes} min
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Intensidad {INTENSITY_LABEL[w.intensity].toLowerCase()} · ~{w.kcal} kcal
                    {w.note ? ` · ${w.note}` : ""}
                  </p>
                </div>
                <button
                  onClick={() => remove(w.id)}
                  aria-label="Eliminar entrenamiento"
                  className="shrink-0 rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {/* formulario de alta */}
      {adding ? (
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-background/50 p-3">
          {/* tipo */}
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              ¿Qué hiciste?
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {WORKOUT_TYPES.map((t) => {
                const Icon = TYPE_ICON[t.key]
                const on = type === t.key
                return (
                  <button
                    key={t.key}
                    onClick={() => setType(t.key)}
                    title={t.hint}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                      on
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    <Icon className="size-5" />
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* intensidad */}
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Intensidad
              <InfoTip label="Qué significa cada intensidad" align="start">
                <span className="font-semibold">Suave:</span> podés hablar tranquilo.{" "}
                <span className="font-semibold">Moderado:</span> respirás fuerte, te cuesta hablar.{" "}
                <span className="font-semibold">Intenso:</span> al límite, casi no podés hablar. A
                más intensidad, más calorías estimadas.
              </InfoTip>
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {WORKOUT_INTENSITIES.map((it) => {
                const on = intensity === it.key
                return (
                  <button
                    key={it.key}
                    onClick={() => setIntensity(it.key)}
                    title={it.hint}
                    className={cn(
                      "rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                      on
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {it.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* minutos */}
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Duración
            </p>
            <PortionStepper
              value={minutes}
              onChange={(v) => setMinutes(Math.round(v))}
              step={5}
              min={5}
              max={300}
              suffix="min"
            />
          </div>

          {/* nota opcional */}
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota (opcional): ej. piernas, 5 km…"
            className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />

          {/* estimación en vivo */}
          <div className="flex items-center justify-center gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm">
            <Flame className="size-4 text-warning" />
            <span className="text-muted-foreground">
              Estimado: <span className="font-bold text-foreground tabular-nums">~{preview} kcal</span>{" "}
              <span className="text-xs">(no se suma a tu día)</span>
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                resetForm()
                setAdding(false)
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card py-2.5 text-sm font-medium text-muted-foreground active:scale-[0.98]"
            >
              <X className="size-4" /> Cancelar
            </button>
            <button
              onClick={save}
              className="flex flex-[2] items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground active:scale-[0.98]"
            >
              <Plus className="size-4" /> Guardar entrenamiento
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border py-3 text-sm font-medium text-muted-foreground hover:border-primary/50 hover:text-primary active:scale-[0.99]"
        >
          <Plus className="size-4" /> Agregar entrenamiento
        </button>
      )}
    </section>
  )
}
