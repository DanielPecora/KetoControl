"use client"

import { useRef, useState } from "react"
import { Download, Upload, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  type Store,
  PROFILE,
  TARGETS,
  PLAN_WEEKS,
  planWeek,
  planDayNumber,
} from "@/lib/keto-data"
import { exportStore, importHistorial } from "@/lib/xlsx-utils"

type Props = {
  store: Store
  today: string
  onImport: (next: Store) => void
}

export function TabPerfil({ store, today, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const week = planWeek(today)
  const dayNum = planDayNumber(today)
  const imc = PROFILE.peso / (PROFILE.altura * PROFILE.altura)

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    importHistorial(file, store).then((next) => {
      onImport(next)
      setMsg(`Historial importado: ${Object.keys(next).length} días en total.`)
    })
    e.target.value = ""
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <User className="size-7" />
        </div>
        <div>
          <h1 className="text-lg font-bold">{PROFILE.nombre}</h1>
          <p className="text-sm text-muted-foreground">
            {PROFILE.edad} años · {PROFILE.peso} kg · {PROFILE.altura} m · IMC {imc.toFixed(1)}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Semana del plan" value={`${week} / ${PLAN_WEEKS}`} />
        <Stat label="Día del plan" value={`${dayNum}`} />
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Objetivos diarios</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Target label="Calorías" value={`${TARGETS.kcal} kcal`} />
          <Target label="Proteína" value={`${TARGETS.protein} g`} />
          <Target label="Grasa" value={`${TARGETS.fat} g`} />
          <Target label="Carbs netos" value={`${TARGETS.carbs} g`} />
          <Target label="Pasos" value="10.000 / día" />
          <Target label="Agua" value="2–3 L / día" />
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Protocolo de suplementos</h2>
        <ul className="space-y-2 text-sm">
          <li className="rounded-lg bg-background p-3">
            <span className="font-medium text-foreground">Magnesio</span>
            <p className="text-muted-foreground">Semanas 1–4: 2 comprimidos con cena · Semanas 5–12: 1 comprimido con cena</p>
          </li>
          <li className="rounded-lg bg-background p-3">
            <span className="font-medium text-foreground">Omega-3</span>
            <p className="text-muted-foreground">1 con almuerzo + 1 con cena (todas las semanas)</p>
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Datos</h2>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleImport}
          className="hidden"
        />
        <div className="flex flex-col gap-2">
          <Button onClick={() => exportStore(store)} className="w-full">
            <Download className="size-4" /> Exportar todo (.xlsx)
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()} className="w-full">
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

function Target({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-background p-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold tabular-nums">{value}</p>
    </div>
  )
}
