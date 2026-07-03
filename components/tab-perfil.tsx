"use client"

import { useRef, useState } from "react"
import { Download, Upload, User, Target, Pencil, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PLAN_WEEKS, planWeek, planDayNumber } from "@/lib/keto-data"
import { PLAN_META } from "@/lib/plan-data"
import { type PlanData, type PlanProfile, type PlanTargets } from "@/lib/plan-defaults"
import { exportStore, importHistorial } from "@/lib/xlsx-utils"
import { fetchAllDays, upsertDays } from "@/lib/use-days"

type Props = {
  userId: string
  today: string
  plan: PlanData
  updatePlan: (next: PlanData) => void
}

const PROFILE_FIELDS: { key: keyof PlanProfile; label: string }[] = [
  { key: "nombre", label: "Nombre" },
  { key: "edad", label: "Edad" },
  { key: "peso", label: "Peso (kg)" },
  { key: "altura", label: "Altura (m)" },
  { key: "pesoObjetivo", label: "Peso objetivo" },
  { key: "objetivo", label: "Objetivo" },
  { key: "actividad", label: "Actividad" },
]

const TARGET_FIELDS: { key: keyof PlanTargets; label: string }[] = [
  { key: "kcal", label: "Calorías (kcal)" },
  { key: "protein", label: "Proteína (g)" },
  { key: "fat", label: "Grasa (g)" },
  { key: "carbs", label: "Carbs netos (g)" },
  { key: "water", label: "Agua (ml)" },
  { key: "steps", label: "Pasos" },
]

export function TabPerfil({ userId, today, plan, updatePlan }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [msgError, setMsgError] = useState(false)
  const [busy, setBusy] = useState(false)
  const week = planWeek(today)
  const dayNum = planDayNumber(today)

  const [editProfile, setEditProfile] = useState(false)
  const [draftProfile, setDraftProfile] = useState<PlanProfile>(plan.profile)
  const [editTargets, setEditTargets] = useState(false)
  const [draftTargets, setDraftTargets] = useState<Record<keyof PlanTargets, string>>({
    kcal: "",
    protein: "",
    fat: "",
    carbs: "",
    water: "",
    steps: "",
  })

  function startProfile() {
    setDraftProfile(plan.profile)
    setEditProfile(true)
  }
  function saveProfile() {
    updatePlan({ ...plan, profile: draftProfile })
    setEditProfile(false)
  }
  function startTargets() {
    setDraftTargets({
      kcal: String(plan.targets.kcal),
      protein: String(plan.targets.protein),
      fat: String(plan.targets.fat),
      carbs: String(plan.targets.carbs),
      water: String(plan.targets.water),
      steps: String(plan.targets.steps),
    })
    setEditTargets(true)
  }
  function saveTargets() {
    const num = (v: string) => Math.max(0, Number(v.replace(",", ".")) || 0)
    updatePlan({
      ...plan,
      targets: {
        kcal: num(draftTargets.kcal),
        protein: num(draftTargets.protein),
        fat: num(draftTargets.fat),
        carbs: num(draftTargets.carbs),
        water: num(draftTargets.water),
        steps: num(draftTargets.steps),
      },
    })
    setEditTargets(false)
  }

  function notify(text: string, error = false) {
    setMsg(text)
    setMsgError(error)
  }

  async function handleExport() {
    setBusy(true)
    notify("Preparando exportación…")
    try {
      const all = await fetchAllDays()
      exportStore(all)
      notify(`Exportados ${Object.keys(all).length} días.`)
    } catch {
      notify("No se pudo exportar.", true)
    }
    setBusy(false)
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setBusy(true)
    notify("Importando…")
    ;(async () => {
      try {
        const current = await fetchAllDays()
        const next = await importHistorial(file, current)
        await upsertDays(userId, next)
        notify(`Historial importado: ${Object.keys(next).length} días en total.`)
      } catch {
        notify("No se pudo importar el archivo.", true)
      }
      setBusy(false)
    })()
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <User className="size-7" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">{plan.profile.nombre}</h1>
          <p className="text-sm text-muted-foreground">
            Nutricionista: {PLAN_META.nutricionista} · inicio {PLAN_META.inicio}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Semana del plan" value={`${week} / ${PLAN_WEEKS}`} />
        <Stat label="Día del plan" value={`${dayNum}`} />
      </section>

      {/* Datos personales (editable) */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">Datos personales</h2>
          {editProfile ? (
            <EditActions onCancel={() => setEditProfile(false)} onSave={saveProfile} />
          ) : (
            <EditButton onClick={startProfile} />
          )}
        </div>
        {editProfile ? (
          <div className="flex flex-col gap-2">
            {PROFILE_FIELDS.map((f) => (
              <label key={f.key} className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{f.label}</span>
                <input
                  value={draftProfile[f.key]}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, [f.key]: e.target.value }))}
                  className="rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
            ))}
          </div>
        ) : (
          <div className="flex flex-col">
            {PROFILE_FIELDS.map((f) => (
              <div key={f.key} className="flex justify-between gap-3 border-b border-border/50 py-2 text-sm last:border-0">
                <span className="text-muted-foreground">{f.label}</span>
                <span className="text-right font-medium text-foreground">{plan.profile[f.key] || "—"}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Objetivos diarios (editable) */}
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Target className="size-4" /> Objetivos diarios
          </h2>
          {editTargets ? (
            <EditActions onCancel={() => setEditTargets(false)} onSave={saveTargets} />
          ) : (
            <EditButton onClick={startTargets} />
          )}
        </div>
        {editTargets ? (
          <div className="grid grid-cols-2 gap-2">
            {TARGET_FIELDS.map((f) => (
              <label key={f.key} className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{f.label}</span>
                <input
                  inputMode="numeric"
                  value={draftTargets[f.key]}
                  onChange={(e) => setDraftTargets((t) => ({ ...t, [f.key]: e.target.value }))}
                  className="rounded-md border border-input bg-background px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <TargetView label="Calorías" value={`${plan.targets.kcal} kcal`} />
            <TargetView label="Proteína" value={`${plan.targets.protein} g`} />
            <TargetView label="Grasa" value={`${plan.targets.fat} g`} />
            <TargetView label="Carbs netos" value={`${plan.targets.carbs} g`} />
            <TargetView label="Agua" value={`${(plan.targets.water / 1000).toFixed(1)} L`} />
            <TargetView label="Pasos" value={plan.targets.steps.toLocaleString("es-AR")} />
          </div>
        )}
      </section>

      {/* Datos / backup */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Datos</h2>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
        <div className="flex flex-col gap-2">
          <Button onClick={handleExport} disabled={busy} className="w-full">
            <Download className="size-4" /> Exportar todo (.xlsx)
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()} disabled={busy} className="w-full">
            <Upload className="size-4" /> Importar historial (.xlsx)
          </Button>
        </div>
        {msg && <p className={`mt-2 text-xs ${msgError ? "text-destructive" : "text-success"}`}>{msg}</p>}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
    </div>
  )
}

function TargetView({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-background p-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold tabular-nums">{value}</p>
    </div>
  )
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 text-xs font-medium text-primary">
      <Pencil className="size-3.5" /> Editar
    </button>
  )
}

function EditActions({ onCancel, onSave }: { onCancel: () => void; onSave: () => void }) {
  return (
    <div className="flex items-center gap-1">
      <button onClick={onCancel} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
        <X className="size-4" />
      </button>
      <button onClick={onSave} aria-label="Guardar" className="rounded-md bg-primary p-1 text-primary-foreground">
        <Check className="size-4" />
      </button>
    </div>
  )
}
