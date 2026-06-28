"use client"

import { useRef, useState } from "react"
import { Upload, Copy, Check, ChevronDown, FileSpreadsheet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { type PlanData, withDefaults } from "@/lib/plan-defaults"
import { parsePlanXlsx, planImportSummary } from "@/lib/plan-import"
import { cn } from "@/lib/utils"

type Props = { plan: PlanData; updatePlan: (next: PlanData) => void }

const CLAUDE_PROMPT = `Generá un Excel (.xlsx) descargable de mi dieta keto con estas 3 hojas:

1) "Plan Semanal" — columnas: Comida | Horario | Lun/Mié/Vie | Martes/Jueves | Sábado | Domingo | Kcal aprox. | Proteína aprox.
   (una fila por Desayuno, Almuerzo, Merienda y Cena)

2) "Suplementos" — columnas: Suplemento | Marca | Dosis diaria | Cuándo tomarlo | Por qué | Semanas clave

3) "Perfil" — una fila por objetivo con su valor: Calorías diarias, Proteínas, Grasas, Carbohidratos netos.
   Y datos: Nombre, Peso, Altura, Objetivo, Actividad.

Devolvémelo como archivo .xlsx para descargar.`

export function TabCargarDieta({ plan, updatePlan }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [copied, setCopied] = useState(false)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setBusy(true)
    setOk(false)
    setMsg("Leyendo tu dieta…")
    parsePlanXlsx(file)
      .then((parsed) => {
        const summary = planImportSummary(parsed)
        if (summary === "nada reconocible") {
          setMsg("No reconocí el formato. Usá las hojas 'Plan Semanal', 'Suplementos' y 'Perfil'.")
          setBusy(false)
          return
        }
        const next = withDefaults({
          ...plan,
          meals: parsed.meals ?? plan.meals,
          supplements: parsed.supplements ?? plan.supplements,
          targets: { ...plan.targets, ...(parsed.targets ?? {}) },
          profile: { ...plan.profile, ...(parsed.profile ?? {}) },
        })
        updatePlan(next)
        setOk(true)
        setMsg(`Dieta cargada: ${summary}.`)
        setBusy(false)
      })
      .catch(() => {
        setMsg("No pude leer el archivo. Tiene que ser un .xlsx.")
        setBusy(false)
      })
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(CLAUDE_PROMPT)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <Upload className="size-5 text-primary" /> Cargar mi dieta
        </h1>
        <p className="text-sm text-muted-foreground">Subí tu plan en Excel y queda en tu perfil</p>
      </header>

      <p className="text-sm text-muted-foreground">
        Subí tu dieta en Excel (el mismo formato del plan) y se carga en <span className="font-medium text-foreground">tu perfil</span>:
        menú semanal, suplementos y objetivos de macros. Cada persona puede tener su propia dieta.
      </p>

      <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleFile} className="hidden" />
      <Button onClick={() => fileRef.current?.click()} disabled={busy} size="lg" className="h-14 w-full text-base">
        <FileSpreadsheet className="size-5" /> Subir Excel (.xlsx)
      </Button>

      {msg && (
        <p
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            ok ? "border-success/40 bg-success/10 text-success" : "border-border bg-card text-muted-foreground",
          )}
        >
          {msg}
        </p>
      )}

      {/* Pedirle el Excel a Claude */}
      <div className="rounded-xl border border-border bg-card p-4">
        <button onClick={() => setShowPrompt((s) => !s)} className="flex w-full items-center justify-between text-sm font-medium">
          ¿No tenés el Excel? Pedíselo a Claude
          <ChevronDown className={cn("size-4 transition-transform", showPrompt && "rotate-180")} />
        </button>
        {showPrompt && (
          <div className="mt-3 rounded-lg border border-border bg-background p-3">
            <p className="whitespace-pre-wrap text-xs text-muted-foreground">{CLAUDE_PROMPT}</p>
            <Button variant="secondary" size="sm" onClick={copyPrompt} className="mt-2 w-full">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copiado" : "Copiar prompt"}
            </Button>
          </div>
        )}
      </div>

      {/* Resumen del plan actual */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Tu dieta actual</h2>
        <p className="text-sm text-foreground">
          {plan.meals.length} comidas · {plan.supplements.length} suplementos
        </p>
        <p className="text-xs tabular-nums text-muted-foreground">
          Objetivos: {plan.targets.kcal} kcal · {plan.targets.protein}P · {plan.targets.fat}G · {plan.targets.carbs}C
        </p>
      </section>
    </div>
  )
}
