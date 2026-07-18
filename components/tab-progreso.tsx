"use client"

import { useEffect, useRef, useState } from "react"
import {
  Scale,
  Camera,
  ImagePlus,
  Ruler,
  Plus,
  Trash2,
  X,
  TrendingDown,
  TrendingUp,
  Check,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  type ProgressEntry,
  type MeasureKey,
  type DayRecord,
  MEASURE_FIELDS,
  PROFILE,
  PLAN_WEEKS,
  planWeek,
  planCellDate,
  parseISO,
  formatCorto,
  addDays,
  uid,
} from "@/lib/keto-data"
import { useProgress } from "@/lib/use-progress"
import { useToday, useDaysRange } from "@/lib/use-days"
import { PortionStepper } from "@/components/portion-stepper"
import { TrainingSummary } from "@/components/training-summary"
import { cn } from "@/lib/utils"

const DOW = ["dom.", "lun.", "mar.", "mié.", "jue.", "vie.", "sáb."]

type Props = { today: string; profileId: string }

function n(v: string): number {
  const x = Number(v.replace(",", "."))
  return Number.isFinite(x) ? x : 0
}

export function TabProgreso({ today, profileId }: Props) {
  const { entries, ready, upsertEntry, removeEntry } = useProgress(profileId)
  const photoRef = useRef<HTMLInputElement>(null) // galería (sin capture)
  const cameraRef = useRef<HTMLInputElement>(null) // cámara (capture)

  const currentWeek = Math.max(1, Math.min(PLAN_WEEKS, planWeek(today)))
  const [showForm, setShowForm] = useState(false)
  const [week, setWeek] = useState(currentWeek)
  const [editId, setEditId] = useState<string | null>(null)
  const [weight, setWeight] = useState("")
  const [photo, setPhoto] = useState<string | null>(null)
  const [measures, setMeasures] = useState<Record<string, string>>({})
  const [energy, setEnergy] = useState("")
  const [exercise, setExercise] = useState("")
  const [notes, setNotes] = useState("")
  const [lbIndex, setLbIndex] = useState<number | null>(null)

  const withWeight = entries.filter((e) => e.weight > 0)
  const baseWeight = withWeight[0]?.weight ?? PROFILE.peso
  const lastWeight = withWeight[withWeight.length - 1]?.weight ?? PROFILE.peso
  const totalDiff = lastWeight - baseWeight

  const photos = entries.filter((e) => e.photo)

  // abre el carousel en la foto de esa entrada (por id)
  function openPhoto(id: string) {
    const i = photos.findIndex((p) => p.id === id)
    if (i >= 0) setLbIndex(i)
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPhoto(reader.result as string)
    reader.readAsDataURL(file)
  }

  // Carga en el formulario el registro de esa semana (para editar) o lo deja vacío (semana nueva).
  function fillFromWeek(w: number) {
    const e = entries.find((x) => x.week === w)
    if (e) {
      setEditId(e.id)
      setWeight(e.weight > 0 ? String(e.weight) : "")
      setPhoto(e.photo)
      const ms: Record<string, string> = {}
      for (const f of MEASURE_FIELDS) {
        const v = e.measures[f.key]
        if (v) ms[f.key] = String(v)
      }
      setMeasures(ms)
      setEnergy(e.energy ? String(e.energy) : "")
      setExercise(e.exercise ?? "")
      setNotes(e.notes ?? "")
    } else {
      setEditId(null)
      setWeight("")
      setPhoto(null)
      setMeasures({})
      setEnergy("")
      setExercise("")
      setNotes("")
    }
  }

  function changeWeek(w: number) {
    setWeek(w)
    fillFromWeek(w)
  }

  // Primera semana sin registro (1..actual); si están todas cargadas, la actual.
  function nextEmptyWeek(): number {
    for (let w = 1; w <= currentWeek; w++) {
      if (!entries.some((e) => e.week === w)) return w
    }
    return currentWeek
  }

  function openForm() {
    const w = nextEmptyWeek()
    setShowForm(true)
    setWeek(w)
    fillFromWeek(w)
  }

  // abrir el formulario cargado con una semana ya registrada (desde el historial)
  function editWeek(w: number) {
    setShowForm(true)
    changeWeek(w)
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function resetForm() {
    setShowForm(false)
    setEditId(null)
    setWeight("")
    setPhoto(null)
    setMeasures({})
    setEnergy("")
    setExercise("")
    setNotes("")
    setWeek(currentWeek)
  }

  function save() {
    const parsedMeasures: Partial<Record<MeasureKey, number>> = {}
    for (const f of MEASURE_FIELDS) {
      const v = n(measures[f.key] ?? "")
      if (v > 0) parsedMeasures[f.key] = v
    }
    const entry: ProgressEntry = {
      id: editId ?? uid(),
      date: planCellDate(week, 0), // miércoles de esa semana del reto
      week,
      weight: n(weight),
      photo,
      measures: parsedMeasures,
      energy: n(energy) > 0 ? Math.min(10, Math.max(1, Math.round(n(energy)))) : undefined,
      exercise: exercise.trim() || undefined,
      notes: notes.trim() || undefined,
    }
    upsertEntry(entry)
    resetForm()
  }

  const canSave =
    n(weight) > 0 ||
    !!photo ||
    Object.values(measures).some((v) => n(v) > 0) ||
    n(energy) > 0 ||
    !!exercise.trim() ||
    !!notes.trim()

  const entryDate = planCellDate(week, 0)
  const dowLabel = DOW[parseISO(entryDate).getDay()]

  if (!ready) {
    return <div className="p-4 text-sm text-muted-foreground">Cargando…</div>
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <Scale className="size-5 text-primary" /> Evolución física
        </h1>
        <p className="text-sm text-muted-foreground">Tu cambio semana a semana</p>
      </header>

      {/* Resumen de peso */}
      <section className="grid grid-cols-3 gap-3">
        <SummaryCard label="Inicial" value={`${baseWeight} kg`} />
        <SummaryCard label="Actual" value={`${lastWeight} kg`} />
        <SummaryCard
          label="Diferencia"
          value={`${totalDiff > 0 ? "+" : ""}${Math.round(totalDiff * 10) / 10} kg`}
          tone={totalDiff < 0 ? "success" : totalDiff > 0 ? "warning" : "muted"}
          icon={totalDiff < 0 ? TrendingDown : totalDiff > 0 ? TrendingUp : undefined}
        />
      </section>

      {/* Peso diario: pesaje de hoy + últimos 7 días */}
      <DailyWeight profileId={profileId} today={today} />

      {/* Gráfico de peso */}
      {withWeight.length >= 2 && <WeightChart entries={withWeight} />}

      {/* Resumen de entrenamiento por semana (derivado de los días) */}
      <TrainingSummary profileId={profileId} today={today} />

      {/* Comparador de fotos: elegís qué dos semanas enfrentar */}
      {photos.length >= 2 && <PhotoCompare photos={photos} onOpen={openPhoto} />}

      {/* Botón / formulario para registrar */}
      <input ref={photoRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />

      {!showForm ? (
        <Button onClick={openForm} size="lg" className="h-14 w-full text-base">
          <Plus className="size-5" /> Registrar / editar semana
        </Button>
      ) : (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">{editId ? "Editar" : "Nuevo registro"} · Semana {week}</h3>
            <button onClick={resetForm} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
              <X className="size-5" />
            </button>
          </div>

          {/* Selector de semana del reto — la fecha se fija sola al miércoles */}
          <div className="rounded-lg border border-border bg-background/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Semana del reto</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {dowLabel} {formatCorto(entryDate)}
              </span>
            </div>
            <PortionStepper value={week} onChange={changeWeek} step={1} min={1} max={currentWeek} />
            <p className={cn("mt-2 text-center text-[11px] font-medium", editId ? "text-primary" : "text-muted-foreground")}>
              {editId ? "Ya cargaste esta semana · la vas a editar" : "Semana nueva"}
            </p>
          </div>

          <div className="mt-3">
            <LabeledInput label="Peso (kg)" value={weight} onChange={setWeight} inputMode="decimal" placeholder="0.0" />
          </div>

          {/* Foto */}
          <div className="mt-3">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">Foto de progreso</span>
            {photo ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt="Foto de progreso" className="h-48 w-full rounded-lg object-cover" />
                <button
                  onClick={() => setPhoto(null)}
                  aria-label="Quitar foto"
                  className="absolute right-2 top-2 rounded-full bg-background/80 p-1.5 text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => photoRef.current?.click()}
                  className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary"
                >
                  <ImagePlus className="size-6" /> Subir de galería
                </button>
                <button
                  onClick={() => cameraRef.current?.click()}
                  className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary"
                >
                  <Camera className="size-6" /> Tomar foto
                </button>
              </div>
            )}
          </div>

          {/* Medidas */}
          <div className="mt-3">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Ruler className="size-3.5" /> Medidas (cm) · opcional
            </span>
            <div className="grid grid-cols-3 gap-2">
              {MEASURE_FIELDS.map((f) => (
                <LabeledInput
                  key={f.key}
                  label={f.label}
                  value={measures[f.key] ?? ""}
                  onChange={(v) => setMeasures((m) => ({ ...m, [f.key]: v }))}
                  inputMode="decimal"
                  small
                />
              ))}
            </div>
          </div>

          {/* Energía + ejercicio */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <LabeledInput label="Energía (1-10)" value={energy} onChange={setEnergy} inputMode="numeric" placeholder="1-10" />
            <LabeledInput label="Ejercicio" value={exercise} onChange={setExercise} placeholder="Caminata, gym…" />
          </div>

          {/* Nota */}
          <div className="mt-3">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">Cómo te sentiste</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Energía, ánimo, ropa que entra mejor…"
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <Button onClick={save} disabled={!canSave} className="mt-4 w-full">
            <Check className="size-4" /> {editId ? "Actualizar semana" : "Guardar registro"}
          </Button>
        </section>
      )}

      {/* Historial */}
      {entries.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Historial</h2>
          {[...entries].reverse().map((e, idx, arr) => {
            // diferencia vs el registro anterior (cronológicamente)
            const prev = arr[idx + 1]
            const diff = prev && prev.weight > 0 && e.weight > 0 ? e.weight - prev.weight : null
            return (
              <article key={e.id} className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="flex gap-3 p-3">
                  {e.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={e.photo}
                      alt=""
                      onClick={() => openPhoto(e.id)}
                      className="size-20 shrink-0 cursor-pointer rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <Scale className="size-7 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wide text-primary">
                        Semana {e.week} · {formatCorto(e.date)}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => editWeek(e.week)}
                          aria-label="Editar semana"
                          className="rounded-lg p-2 text-muted-foreground hover:text-primary"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => removeEntry(e.id)}
                          aria-label="Eliminar registro"
                          className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                    {e.weight > 0 && (
                      <p className="mt-0.5 flex items-center gap-2">
                        <span className="text-xl font-bold tabular-nums">{e.weight} kg</span>
                        {diff !== null && diff !== 0 && (
                          <span
                            className={cn(
                              "flex items-center gap-0.5 text-xs font-medium tabular-nums",
                              diff < 0 ? "text-success" : "text-warning",
                            )}
                          >
                            {diff < 0 ? <TrendingDown className="size-3.5" /> : <TrendingUp className="size-3.5" />}
                            {diff > 0 ? "+" : ""}
                            {Math.round(diff * 10) / 10}
                          </span>
                        )}
                      </p>
                    )}
                    {Object.keys(e.measures).length > 0 && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {MEASURE_FIELDS.filter((f) => e.measures[f.key]).map((f) => `${f.label} ${e.measures[f.key]}`).join(" · ")}
                      </p>
                    )}
                    {(e.energy || e.exercise) && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {e.energy ? `⚡ Energía ${e.energy}/10` : ""}
                        {e.energy && e.exercise ? " · " : ""}
                        {e.exercise ? `🏃 ${e.exercise}` : ""}
                      </p>
                    )}
                    {e.notes && <p className="mt-1 text-xs italic text-muted-foreground">“{e.notes}”</p>}
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      )}

      {entries.length === 0 && !showForm && (
        <p className="px-2 text-center text-sm text-muted-foreground">
          Todavía no registraste tu evolución. Tocá “Registrar / editar semana” y empezá por la Semana 1.
        </p>
      )}

      {/* Carousel de fotos a pantalla completa */}
      <PhotoCarousel photos={photos} index={lbIndex} onClose={() => setLbIndex(null)} onIndex={setLbIndex} />
    </div>
  )
}

// Visor a pantalla completa con navegación entre todas las fotos: flechas,
// deslizar (swipe), teclado y puntos. `index` null = cerrado.
function PhotoCarousel({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: ProgressEntry[]
  index: number | null
  onClose: () => void
  onIndex: (i: number) => void
}) {
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    if (index === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowLeft" && index! > 0) onIndex(index! - 1)
      else if (e.key === "ArrowRight" && index! < photos.length - 1) onIndex(index! + 1)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [index, photos.length, onClose, onIndex])

  if (index === null) return null
  const entry = photos[index]
  if (!entry) return null
  const atStart = index === 0
  const atEnd = index === photos.length - 1
  const go = (i: number) => {
    if (i >= 0 && i < photos.length) onIndex(i)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90" onClick={onClose}>
      {/* Encabezado con semana / peso */}
      <div className="flex items-center justify-between p-4 text-white" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm font-medium">
          Semana {entry.week}
          {entry.weight > 0 ? ` · ${entry.weight} kg` : ""}
          <span className="ml-2 text-white/50">
            {index + 1}/{photos.length}
          </span>
        </span>
        <button onClick={onClose} aria-label="Cerrar" className="rounded-full bg-white/15 p-2 text-white">
          <X className="size-5" />
        </button>
      </div>

      {/* Imagen + zona de swipe */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-2"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (dx > 50) go(index - 1)
          else if (dx < -50) go(index + 1)
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entry.photo!}
          alt={`Semana ${entry.week}`}
          className="max-h-full max-w-full rounded-lg object-contain"
        />

        {!atStart && (
          <button
            onClick={() => go(index - 1)}
            aria-label="Foto anterior"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white active:scale-95"
          >
            <ChevronLeft className="size-6" />
          </button>
        )}
        {!atEnd && (
          <button
            onClick={() => go(index + 1)}
            aria-label="Foto siguiente"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white active:scale-95"
          >
            <ChevronRight className="size-6" />
          </button>
        )}
      </div>

      {/* Puntos de navegación */}
      <div className="flex items-center justify-center gap-1.5 p-4" onClick={(e) => e.stopPropagation()}>
        {photos.map((p, i) => (
          <button
            key={p.id}
            onClick={() => go(i)}
            aria-label={`Ir a la foto ${i + 1}`}
            className={cn(
              "size-2 rounded-full transition-colors",
              i === index ? "bg-white" : "bg-white/40",
            )}
          />
        ))}
      </div>
    </div>
  )
}

// Pesaje diario: guarda el peso de hoy en el registro del día y muestra los últimos 7 con su promedio.
function DailyWeight({ profileId, today }: { profileId: string; today: string }) {
  const { record, updateDay } = useToday(profileId, today)
  const { store } = useDaysRange(profileId, addDays(today, -6), today)
  const [val, setVal] = useState("")

  const savedToday = record.weight ?? 0

  function save() {
    const w = n(val)
    if (w <= 0) return
    updateDay(today, (rec) => ({ ...rec, weight: w }))
    setVal("")
  }

  // últimos 7 días (hoy sale del estado optimista de useToday)
  const dates: string[] = []
  for (let i = 6; i >= 0; i--) dates.push(addDays(today, -i))
  const recent = dates
    .map((d) => ({ date: d, kg: d === today ? savedToday : (store[d] as DayRecord | undefined)?.weight ?? 0 }))
    .filter((x) => x.kg > 0)
  const avg7 = recent.length ? recent.reduce((a, b) => a + b.kg, 0) / recent.length : null

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
          <Scale className="size-4" /> Peso de hoy
        </h2>
        {avg7 !== null && (
          <span className="text-xs text-muted-foreground">
            prom. 7d <span className="font-bold tabular-nums text-foreground">{Math.round(avg7 * 10) / 10} kg</span>
          </span>
        )}
      </div>

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <LabeledInput
            label={savedToday > 0 ? `Hoy: ${savedToday} kg (editar)` : "Peso en ayunas (kg)"}
            value={val}
            onChange={setVal}
            inputMode="decimal"
            placeholder={savedToday > 0 ? String(savedToday) : "0.0"}
          />
        </div>
        <Button onClick={save} disabled={n(val) <= 0} className="h-9">
          <Check className="size-4" /> Guardar
        </Button>
      </div>

      {recent.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recent.map((r) => (
            <span
              key={r.date}
              className={cn(
                "rounded-md px-2 py-1 text-[11px] font-medium tabular-nums",
                r.date === today ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
              )}
            >
              {r.date.slice(8, 10)}/{r.date.slice(5, 7)} · {r.kg}
            </span>
          ))}
        </div>
      )}

      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        Pesate todos los días apenas te levantás, en ayunas. El promedio de 7 días es más confiable que un día suelto.
      </p>
    </section>
  )
}

function SummaryCard({
  label,
  value,
  tone = "muted",
  icon: Icon,
}: {
  label: string
  value: string
  tone?: "success" | "warning" | "muted"
  icon?: typeof TrendingDown
}) {
  const color = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-foreground"
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 flex items-center justify-center gap-1 text-lg font-bold tabular-nums", color)}>
        {Icon && <Icon className="size-4" />}
        {value}
      </p>
    </div>
  )
}

// Comparador: elegís dos registros con foto y los ves lado a lado, con la
// diferencia de peso entre ambos. Por defecto: primera vs última foto.
function PhotoCompare({ photos, onOpen }: { photos: ProgressEntry[]; onOpen: (id: string) => void }) {
  const [leftId, setLeftId] = useState(photos[0].id)
  const [rightId, setRightId] = useState(photos[photos.length - 1].id)

  const left = photos.find((p) => p.id === leftId) ?? photos[0]
  const right = photos.find((p) => p.id === rightId) ?? photos[photos.length - 1]
  const diff = left.weight > 0 && right.weight > 0 ? right.weight - left.weight : null

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Comparar fotos</h2>
      <div className="grid grid-cols-2 gap-3">
        <PhotoSide entry={left} photos={photos} onSelect={setLeftId} onOpen={onOpen} />
        <PhotoSide entry={right} photos={photos} onSelect={setRightId} onOpen={onOpen} />
      </div>
      {diff !== null && diff !== 0 && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-medium">
          {diff < 0 ? (
            <TrendingDown className="size-4 text-success" />
          ) : (
            <TrendingUp className="size-4 text-warning" />
          )}
          <span className={cn("tabular-nums", diff < 0 ? "text-success" : "text-warning")}>
            {diff > 0 ? "+" : ""}
            {Math.round(diff * 10) / 10} kg
          </span>
          <span className="text-muted-foreground">
            entre Sem {left.week} y Sem {right.week}
          </span>
        </p>
      )}
    </section>
  )
}

function PhotoSide({
  entry,
  photos,
  onSelect,
  onOpen,
}: {
  entry: ProgressEntry
  photos: ProgressEntry[]
  onSelect: (id: string) => void
  onOpen: (id: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <select
        value={entry.id}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs font-medium outline-none focus:ring-2 focus:ring-ring"
      >
        {photos.map((p) => (
          <option key={p.id} value={p.id}>
            Semana {p.week}
            {p.weight > 0 ? ` · ${p.weight} kg` : ""}
          </option>
        ))}
      </select>
      <button onClick={() => onOpen(entry.id)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entry.photo!}
          alt={`Semana ${entry.week}`}
          className="aspect-[3/4] w-full rounded-lg object-cover"
        />
      </button>
    </div>
  )
}

function LabeledInput({
  label,
  value,
  onChange,
  inputMode = "text",
  placeholder,
  small,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  inputMode?: "text" | "numeric" | "decimal"
  placeholder?: string
  small?: boolean
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className={cn("text-muted-foreground", small ? "text-[10px] uppercase tracking-wide" : "text-xs font-medium")}>
        {label}
      </span>
      <input
        inputMode={inputMode}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  )
}

// Gráfico de línea simple (SVG, sin librerías)
function WeightChart({ entries }: { entries: ProgressEntry[] }) {
  const W = 320
  const H = 120
  const pad = { top: 12, right: 12, bottom: 20, left: 30 }
  const weights = entries.map((e) => e.weight)
  const min = Math.min(...weights)
  const max = Math.max(...weights)
  const range = max - min || 1
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom

  const points = entries.map((e, i) => {
    const x = pad.left + (entries.length === 1 ? innerW / 2 : (i / (entries.length - 1)) * innerW)
    const y = pad.top + innerH - ((e.weight - min) / range) * innerH
    return { x, y, e }
  })

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Peso (kg)</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Gráfico de evolución del peso">
        {/* eje de referencia min/max */}
        <text x={pad.left - 4} y={pad.top + 4} textAnchor="end" className="fill-muted-foreground text-[9px]">
          {Math.round(max)}
        </text>
        <text x={pad.left - 4} y={pad.top + innerH} textAnchor="end" className="fill-muted-foreground text-[9px]">
          {Math.round(min)}
        </text>
        {/* área bajo la curva */}
        <path
          d={`${path} L ${points[points.length - 1].x.toFixed(1)} ${pad.top + innerH} L ${points[0].x.toFixed(1)} ${pad.top + innerH} Z`}
          className="fill-primary/15"
        />
        {/* línea */}
        <path d={path} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {/* puntos */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={3} className="fill-primary" />
            <text x={p.x} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[8px]">
              S{p.e.week}
            </text>
          </g>
        ))}
      </svg>
    </section>
  )
}
