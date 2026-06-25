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
  Save,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { type FoodItem, uid, toISODate } from "@/lib/keto-data"
import { type Recipe } from "@/lib/recipes"
import { parseClaudeRecipe, parseRecipeFile, isImageFile } from "@/lib/import-utils"
import { findFoodByName, scaleFood } from "@/lib/foods"
import { useFoods } from "@/lib/use-foods"
import { cn } from "@/lib/utils"

type Props = {
  userId: string
  onSave: (recipe: Recipe) => void
  onCancel: () => void
}

type Row = {
  id: string
  name: string
  qty: string
  kcal: string
  protein: string
  fat: string
  carbs: string
  foodId: string // vinculado a un alimento conocido (auto-cálculo); "" = manual
}

function emptyRow(): Row {
  return { id: uid(), name: "", qty: "", kcal: "", protein: "", fat: "", carbs: "", foodId: "" }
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
    foodId: "",
  }))
}

const CLAUDE_PROMPT = `Te paso la foto de mi comida. Analizala y devolvé SOLO una tabla con estas columnas:
Alimento | Cantidad | Calorías | Proteína | Grasa | Carbs netos
UNA FILA POR CADA ALIMENTO que veas en el plato, con valores numéricos sin unidades. Sin texto extra.`

export function RecipeEditor({ userId, onSave, onCancel }: Props) {
  const photoRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { foods, addFood } = useFoods(userId)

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

  // ----- ingredientes con autocompletado -----
  function patchRow(id: string, patch: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  function onName(id: string, value: string) {
    const match = findFoodByName(foods, value)
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        if (match) {
          const m = scaleFood(match, n(r.qty))
          return { ...r, name: value, foodId: match.id, kcal: String(m.kcal), protein: String(m.protein), fat: String(m.fat), carbs: String(m.carbs) }
        }
        return { ...r, name: value, foodId: "" }
      }),
    )
  }

  function onQty(id: string, value: string) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        if (r.foodId) {
          const food = foods.find((f) => f.id === r.foodId)
          if (food) {
            const m = scaleFood(food, n(value))
            return { ...r, qty: value, kcal: String(m.kcal), protein: String(m.protein), fat: String(m.fat), carbs: String(m.carbs) }
          }
        }
        return { ...r, qty: value }
      }),
    )
  }

  function onMacro(id: string, field: "kcal" | "protein" | "fat" | "carbs", value: string) {
    patchRow(id, { [field]: value, foodId: "" })
  }

  function saveFood(id: string) {
    const r = rows.find((x) => x.id === id)
    if (!r) return
    const q = n(r.qty)
    if (!r.name.trim() || q <= 0) return
    const saved = addFood({
      name: r.name.trim(),
      kcal: Math.round((n(r.kcal) / q) * 100),
      protein: Math.round((n(r.protein) / q) * 100 * 10) / 10,
      fat: Math.round((n(r.fat) / q) * 100 * 10) / 10,
      carbs: Math.round((n(r.carbs) / q) * 100 * 10) / 10,
    })
    patchRow(id, { foodId: saved.id })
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
      {/* lista de alimentos para autocompletar */}
      <datalist id="recipe-foods">
        {foods.map((f) => (
          <option key={f.id} value={f.name} />
        ))}
      </datalist>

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

      {stage === "menu" && (
        <div className="grid grid-cols-2 gap-2">
          <ModeBtn icon={NotebookPen} label="Cargar a mano" highlight onClick={() => { setRows([emptyRow()]); setStage("form") }} />
          <ModeBtn icon={ClipboardPaste} label="Pegar de Claude" onClick={() => setStage("pegar")} />
          <ModeBtn icon={Paperclip} label="Archivo" onClick={() => fileRef.current?.click()} />
          <ModeBtn icon={Camera} label="Foto" onClick={() => photoRef.current?.click()} />
        </div>
      )}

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

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Ingredientes <span className="font-normal">· escribí el alimento y la cantidad; los macros se calculan solos si ya está cargado</span>
            </span>
            {rows.map((row, idx) => {
              const linked = !!row.foodId
              const canSave = !linked && row.name.trim() !== "" && n(row.qty) > 0 && (n(row.kcal) > 0 || n(row.protein) > 0 || n(row.fat) > 0 || n(row.carbs) > 0)
              return (
                <div key={row.id} className="rounded-lg border border-border bg-background p-2.5">
                  <div className="mb-2 flex items-center gap-2">
                    <input
                      list="recipe-foods"
                      value={row.name}
                      onChange={(e) => onName(row.id, e.target.value)}
                      placeholder={`Alimento ${idx + 1}`}
                      className="flex-1 rounded-md border border-input bg-card px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                    <input
                      inputMode="decimal"
                      value={row.qty}
                      onChange={(e) => onQty(row.id, e.target.value)}
                      placeholder="g"
                      className="w-16 rounded-md border border-input bg-card px-2 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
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
                  <div className="grid grid-cols-4 gap-1.5">
                    <MiniField label="Kcal" value={row.kcal} onChange={(v) => onMacro(row.id, "kcal", v)} readOnly={linked} />
                    <MiniField label="Prot" value={row.protein} onChange={(v) => onMacro(row.id, "protein", v)} readOnly={linked} />
                    <MiniField label="Gras" value={row.fat} onChange={(v) => onMacro(row.id, "fat", v)} readOnly={linked} />
                    <MiniField label="Carbs" value={row.carbs} onChange={(v) => onMacro(row.id, "carbs", v)} readOnly={linked} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    {linked ? (
                      <span className="flex items-center gap-1 text-[10px] font-medium text-success">
                        <Zap className="size-3" /> Macros automáticos por cantidad
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Alimento nuevo · cargá los macros</span>
                    )}
                    {canSave && (
                      <button onClick={() => saveFood(row.id)} className="flex items-center gap-1 text-[10px] font-medium text-primary">
                        <Save className="size-3" /> Guardar alimento
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
            <button
              onClick={() => setRows((p) => [...p, emptyRow()])}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2 text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary"
            >
              <Plus className="size-4" /> Agregar ingrediente
            </button>
          </div>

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
        highlight ? "border-accent/50 bg-accent/10 text-accent" : "border-border bg-background text-foreground hover:border-primary/50",
      )}
    >
      <Icon className="size-5" />
      {label}
    </button>
  )
}

function MiniField({
  label,
  value,
  onChange,
  readOnly,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  readOnly?: boolean
}) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span>
      <input
        inputMode="decimal"
        value={value}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full rounded-md border border-input px-1.5 py-1 text-xs tabular-nums outline-none focus:ring-2 focus:ring-ring",
          readOnly ? "bg-muted text-muted-foreground" : "bg-card",
        )}
      />
    </label>
  )
}
