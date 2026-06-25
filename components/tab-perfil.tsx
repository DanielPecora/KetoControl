"use client"

import { useRef, useState } from "react"
import { Download, Upload, User, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PLAN_WEEKS, planWeek, planDayNumber } from "@/lib/keto-data"
import { PLAN_META, PROFILE_ROWS, GOAL_S12, GOAL_FINAL, MACRO_TARGETS } from "@/lib/plan-data"
import { exportStore, importHistorial } from "@/lib/xlsx-utils"
import { fetchAllDays, upsertDays } from "@/lib/use-days"

type Props = {
  userId: string
  today: string
}

export function TabPerfil({ userId, today }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const week = planWeek(today)
  const dayNum = planDayNumber(today)

  async function handleExport() {
    setBusy(true)
    setMsg("Preparando exportación…")
    try {
      const all = await fetchAllDays()
      exportStore(all)
      setMsg(`Exportados ${Object.keys(all).length} días.`)
    } catch {
      setMsg("No se pudo exportar.")
    }
    setBusy(false)
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setBusy(true)
    setMsg("Importando…")
    ;(async () => {
      try {
        const current = await fetchAllDays()
        const next = await importHistorial(file, current)
        await upsertDays(userId, next)
        setMsg(`Historial importado: ${Object.keys(next).length} días en total.`)
      } catch {
        setMsg("No se pudo importar el archivo.")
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
        <div>
          <h1 className="text-lg font-bold">{PLAN_META.titulo}</h1>
          <p className="text-sm text-muted-foreground">
            Nutricionista: {PLAN_META.nutricionista} · inicio {PLAN_META.inicio}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Semana del plan" value={`${week} / ${PLAN_WEEKS}`} />
        <Stat label="Día del plan" value={`${dayNum}`} />
      </section>

      {/* Datos personales */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Datos personales</h2>
        <div className="flex flex-col">
          {PROFILE_ROWS.map((r) => (
            <div key={r.label} className="flex justify-between gap-3 border-b border-border/50 py-2 text-sm last:border-0">
              <span className="text-muted-foreground">{r.label}</span>
              <span className="text-right font-medium text-foreground">{r.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Objetivos de peso */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Target className="size-4" /> Objetivos de peso
        </h2>
        <div className="flex items-center justify-between gap-2 text-center">
          <Goal label="Actual" value="122 kg" />
          <span className="text-muted-foreground">→</span>
          <Goal label="Semana 12" value={GOAL_S12} tone="warning" />
          <span className="text-muted-foreground">→</span>
          <Goal label="Meta final" value={GOAL_FINAL} tone="success" />
        </div>
      </section>

      {/* Objetivos diarios */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Objetivos diarios</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {MACRO_TARGETS.map((t) => (
            <div key={t.macro} className="rounded-lg bg-background p-2.5">
              <p className="text-xs text-muted-foreground">{t.macro}</p>
              <p className="font-semibold tabular-nums">{t.objetivo}</p>
            </div>
          ))}
        </div>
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
        {msg && <p className="mt-2 text-xs text-success">{msg}</p>}
      </section>

      <p className="px-2 text-center text-xs text-muted-foreground">
        Plan cetogénico estricto de 12 semanas · inicio 24/06/2026
      </p>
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

function Goal({ label, value, tone = "muted" }: { label: string; value: string; tone?: "muted" | "warning" | "success" }) {
  const color = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-foreground"
  return (
    <div className="flex-1">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`text-sm font-bold tabular-nums ${color}`}>{value}</p>
    </div>
  )
}
