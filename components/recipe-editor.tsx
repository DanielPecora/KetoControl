"use client"

import { useRef, useState } from "react"
import {
  Camera,
  ClipboardPaste,
  Paperclip,
  NotebookPen,
  Sparkles,
  Check,
  X,
  Trash2,
  Plus,
  Copy,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { type FoodItem, uid, toISODate } from "@/lib/keto-data"
import { type Recipe } from "@/lib/recipes"
import { parseClaudeRecipe, parseRecipeFile, isImageFile } from "@/lib/import-utils"
import { cn } from "@/lib/utils"

type Props = {
  onSave: (recipe: Recipe) => void
  onCancel: () => void
}

type Row = { id: string; name: string; qty: string; kcal: string; protein: string; fat: string; carbs: string }

function emptyRow(): Row {
  return { id: uid(), name: "", qty: "", kcal: "", protein: "", fat: "", carbs: "" }
}

function n(v: string): number {
  const x = Number(v.replace(",", "."))
  return Number.isFinite(x) ? x : 0
}

function itemsToRows(items: FoodItem[]): Row[] {
  if (!items.length) return [emptyRow()]
  return items.map((it) => ({
    id: it.id || uid(),
    name: it.name,
    qty: it.qty ? String(it.qty) : "",
    kcal: it.kcal ? String(it.kcal) : "",
    protein: it.protein ? String(it.protein) : "",
    fat: it.fat ? String(it.fat) : "",
    carbs: it.carbs ? String(it.carbs) : "",
  }))
}

const CLAUDE_PROMPT = `Pasame esta receta en JSON con este formato exacto:
{"name":"Nombre","servings":2,"instructions":"pasos breves",
"items":[{"name":"Ingrediente","qty":100,"kcal":0,"protein":0,"fat":0,"carbs":0}]}
qty en gramos, valores numéricos sin unidades.`

export function RecipeEditor({ onSave, onCancel }: Props) {
  const photoRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [stage, setStage] = useState<"menu" | "pegar" | "form">("menu")
  const [pasteText, setPasteText] = useState("")
  const [showPrompt, setShowPrompt] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState("")
  const [servings, setServings] = useState("1")
  const [photo, setPhoto] = useState<string | null>(null)
  const [instructions, setInstructions] = useState("")
  const [rows, setRows] = useState<Row[]>([emptyRow()])

  const items: FoodItem[] = rows
    .filter((r) => r.name.trim())
    .map((r) => ({
      id: r.id,
      name: r.name.trim(),
      qty: n(r.qty),
      kcal: n(r.kcal),
      protein: n(r.protein),
      fat: n(r.fat),
      carbs: n(r.carbs),
    }))

  // autocálculo en vivo
  const total = items.reduce(
    (a, it) => ({
      kcal: a.kcal + it.kcal,
      protein: a.protein + it.protein,
      fat: a.fat + it.fat,
      carbs: a.carbs + it.carbs,
    }),
    { kcal: 0, protein: 0, fat: 0, carbs: 0 },
  )
  const srv = Math.max(1, Math.round(n(servings)) || 1)

  function fillFrom(parsed: { name: string; servings: number; instructions: string; items: FoodItem[] }) {
    if (parsed.name) setName(parsed.name)
    if (parsed.servings) setServings(String(parsed.servings))
    if (parsed.instructions) setInstructions(parsed.instructions)
    setRows(itemsToRows(parsed.items))
    setStage("form")
    setError(parsed.items.length ? null : "No detecté ingredientes; cargalos a mano abajo.")
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhoto(reader.result as string)
      setStage("form")
    }
    reader.readAsDataURL(file)
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (isImageFile(file)) {
      const reader = new FileReader()
      reader.onload = () => {
        setPhoto(reader.result as string)
        setStage("form")
      }
      reader.readAsDataURL(file)
      return
    }
    parseRecipeFile(file)
      .then(fillFrom)
      .catch(() => setError("No pude leer ese archivo. Probá .json, .csv, .xlsx o texto."))
  }

  function interpretPaste() {
    fillFrom(parseClaudeRecipe(pasteText))
  }

  function updateRow(id: string, field: keyof Row, value: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  function save() {
    if (!items.length && !name.trim()) {
      setError("Agregá al menos un nombre o un ingrediente.")
      return
    }
    onSave({
      id: uid(),
      name: name.trim() || "Receta sin nombre",
      photo,
      servings: srv,
      ingredients: items,
      instructions: instructions.trim(),
      createdAt: toISODate(new Date()),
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
    <section className="rounded-xl border border-accent/40 bg-card p-4">
      <input ref={photoRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv,.json,.txt,.md,text/plain,application/json"
        onChange={handleFile}
        className="hidden"
      />

      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold">
          <NotebookPen className="size-5 text-accent" /> Nueva receta
        </h3>
        <button onClick={onCancel} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
          <X className="size-5" />
        </button>
      </div>

      {error && (
        <p className="mb-3 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-foreground">{error}</p>
      )}

      {/* Menú de modos */}
      {stage === "menu" && (
        <div className="grid grid-cols-2 gap-2">
          <ModeBtn icon={ClipboardPaste} label="Pegar de Claude" highlight onClick={() => setStage("pegar")} />
          <ModeBtn icon={Paperclip} label="Archivo" onClick={() => fileRef.current?.click()} />
          <ModeBtn icon={Camera} label="Foto" onClick={() => photoRef.current?.click()} />
          <ModeBtn
            icon={NotebookPen}
            label="Cargar a mano"
            onClick={() => {
              setRows([emptyRow()])
              setStage("form")
            }}
          />
        </div>
      )}

      {/* Pegar texto */}
      {stage === "pegar" && (
        <div>
          <textarea
            autoFocus
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={6}
            placeholder="Pegá la receta de Claude (JSON, tabla o lista con ingredientes y macros)…"
            className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => setShowPrompt((s) => !s)}
            className="mt-2 flex w-full items-center justify-between rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground"
          >
            ¿Cómo pedírsela a Claude?
            <ChevronDown className={cn("size-4 transition-transform", showPrompt && "rotate-180")} />
          </button>
          {showPrompt && (
            <div className="mt-2 rounded-lg border border-border bg-background p-3">
              <p className="whitespace-pre-wrap text-xs text-muted-foreground">{CLAUDE_PROMPT}</p>
              <Button variant="secondary" size="sm" onClick={copyPrompt} className="mt-2 w-full">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copiado" : "Copiar prompt"}
              </Button>
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <Button onClick={interpretPaste} disabled={!pasteText.trim()} className="flex-1">
              <Sparkles className="size-4" /> Interpretar
            </Button>
            <Button variant="secondary" onClick={() => setStage("menu")} className="flex-1">
              Volver
            </Button>
          </div>
        </div>
      )}

      {/* Formulario editable */}
      {stage === "form" && (
        <div className="flex flex-col gap-3">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="h-40 w-full rounded-lg object-cover" />
          )}

          <div className="grid grid-cols-[1fr_auto] gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">Nombre</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Tortilla keto"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="flex w-20 flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">Porciones</span>
              <input
                inputMode="numeric"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          </div>

          {/* Ingredientes */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Ingredientes</span>
            {rows.map((row, idx) => (
              <div key={row.id} className="rounded-lg border border-border bg-background p-2.5">
                <div className="mb-2 flex items-center gap-2">
                  <input
                    value={row.name}
                    onChange={(e) => updateRow(row.id, "name", e.target.value)}
                    placeholder={`Ingrediente ${idx + 1}`}
                    className="flex-1 rounded-md border border-input bg-card px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  {rows.length > 1 && (
                    <button
                      onClick={() => setRows((p) => p.filter((r) => r.id !== row.id))}
                      aria-label="Eliminar"
                      className="rounded-md p-1.5 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  <MiniField label="g/u" value={row.qty} onChange={(v) => updateRow(row.id, "qty", v)} />
                  <MiniField label="Kcal" value={row.kcal} onChange={(v) => updateRow(row.id, "kcal", v)} />
                  <MiniField label="Prot" value={row.protein} onChange={(v) => updateRow(row.id, "protein", v)} />
                  <MiniField label="Gras" value={row.fat} onChange={(v) => updateRow(row.id, "fat", v)} />
                  <MiniField label="Carbs" value={row.carbs} onChange={(v) => updateRow(row.id, "carbs", v)} />
                </div>
              </div>
            ))}
            <button
              onClick={() => setRows((p) => [...p, emptyRow()])}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2 text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary"
            >
              <Plus className="size-4" /> Agregar ingrediente
            </button>
          </div>

          {/* Autocálculo */}
          <div className="rounded-lg bg-muted p-3 text-xs tabular-nums">
            <div className="flex items-center justify-between font-semibold">
              <span>Total receta</span>
              <span>
                {Math.round(total.kcal)} kcal · {Math.round(total.protein)}P · {Math.round(total.fat)}G ·{" "}
                {Math.round(total.carbs * 10) / 10}C
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-muted-foreground">
              <span>Por porción ({srv})</span>
              <span>
                {Math.round(total.kcal / srv)} kcal · {Math.round(total.protein / srv)}P · {Math.round(total.fat / srv)}G ·{" "}
                {Math.round((total.carbs / srv) * 10) / 10}C
              </span>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">Preparación (opcional)</span>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={2}
              placeholder="Pasos breves…"
              className="resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <Button onClick={save} className="w-full">
            <Check className="size-4" /> Guardar receta
          </Button>
        </div>
      )}
    </section>
  )
}

function ModeBtn({
  icon: Icon,
  label,
  onClick,
  highlight,
}: {
  icon: typeof Camera
  label: string
  onClick: () => void
  highlight?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex h-16 flex-col items-center justify-center gap-1.5 rounded-xl border text-center text-xs font-medium transition-colors active:scale-[0.98]",
        highlight
          ? "border-accent/50 bg-accent/10 text-accent"
          : "border-border bg-background text-foreground hover:border-primary/50",
      )}
    >
      <Icon className="size-5" />
      {label}
    </button>
  )
}

function MiniField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span>
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-card px-1.5 py-1 text-xs tabular-nums outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  )
}
