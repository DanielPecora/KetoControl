"use client"

import { useRef, useState } from "react"
import {
  Camera,
  ClipboardPaste,
  Paperclip,
  Sparkles,
  Check,
  X,
  Trash2,
  Copy,
  ChevronDown,
  Apple,
  ChefHat,
  Save,
  Zap,
  CookingPot,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MealForm } from "@/components/meal-form"
import { type DayRecord, type Meal, type FoodItem, EATING_WINDOWS, uid } from "@/lib/keto-data"
import { parseClaudeText, parseImportFile, isImageFile, type ParsedImport } from "@/lib/import-utils"
import { findFoodByName, scaleFood } from "@/lib/foods"
import { useFoods } from "@/lib/use-foods"
import { useRecipes } from "@/lib/use-recipes"
import { recipeTotals, scaleTotals } from "@/lib/recipes"
import { cn } from "@/lib/utils"

type Props = {
  date: string
  userId: string
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
  onDone?: () => void
}

const CLAUDE_PROMPT = `Te paso la foto de mi comida. Analizala y devolvé SOLO una tabla con estas columnas:
Alimento | Cantidad | Calorías | Proteína | Grasa | Carbs netos
UNA FILA POR CADA ALIMENTO que veas en el plato, con valores numéricos sin unidades. Sin texto extra.`

function n(v: string): number {
  const x = Number(v.replace(",", "."))
  return Number.isFinite(x) ? x : 0
}

type AlState = { name: string; grams: string; foodId: string; kcal: string; protein: string; fat: string; carbs: string; window: string }
const emptyAl: AlState = { name: "", grams: "", foodId: "", kcal: "", protein: "", fat: "", carbs: "", window: "almuerzo" }

export function AddFood({ date, userId, updateDay, onDone }: Props) {
  const photoRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { foods, addFood } = useFoods(userId)
  const { recipes } = useRecipes(userId)

  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState("")
  const [showPrompt, setShowPrompt] = useState(false)
  const [copied, setCopied] = useState(false)
  const [preview, setPreview] = useState<ParsedImport | null>(null)
  const [previewWindow, setPreviewWindow] = useState<string>("almuerzo")
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<"alimento" | "receta" | null>(null)

  // alimento suelto
  const [al, setAl] = useState<AlState>(emptyAl)
  // receta
  const [rcId, setRcId] = useState<string>("")
  const [rcPorc, setRcPorc] = useState<string>("1")
  const [rcWindow, setRcWindow] = useState<string>("almuerzo")

  const busy = showForm || pasteOpen || !!preview || mode !== null

  function reset() {
    setPendingPhoto(null)
    setShowForm(false)
    setPasteOpen(false)
    setPasteText("")
    setPreview(null)
    setError(null)
    setMode(null)
    setAl(emptyAl)
    setRcId("")
    setRcPorc("1")
  }

  function openPreview(parsed: ParsedImport) {
    if (!parsed.items.length && !parsed.water && !parsed.steps) {
      setError("No se detectaron alimentos. Probá pegar una tabla o pedirle a Claude el formato de abajo.")
      return
    }
    setError(null)
    setPreview(parsed)
    setPreviewWindow(parsed.window ?? "almuerzo")
    setPasteOpen(false)
  }

  function handlePhotoInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPendingPhoto(reader.result as string)
      setShowForm(true)
    }
    reader.readAsDataURL(file)
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (isImageFile(file)) {
      const reader = new FileReader()
      reader.onload = () => {
        setPendingPhoto(reader.result as string)
        setShowForm(true)
      }
      reader.readAsDataURL(file)
      return
    }
    parseImportFile(file)
      .then(openPreview)
      .catch(() => setError("No pude leer ese archivo. Probá con .csv, .json, .xlsx o texto."))
  }

  function interpretPaste() {
    openPreview(parseClaudeText(pasteText))
  }

  function addMeal(meal: Meal) {
    updateDay(date, (rec) => ({ ...rec, meals: [...rec.meals, meal] }))
    reset()
    onDone?.()
  }

  function removePreviewItem(id: string) {
    setPreview((p) => (p ? { ...p, items: p.items.filter((it) => it.id !== id) } : p))
  }

  function confirmImport() {
    if (!preview) return
    const newMeals: Meal[] = preview.items.map((it) => ({ id: uid(), photo: null, window: previewWindow, items: [it] }))
    updateDay(date, (rec) => ({
      ...rec,
      meals: [...rec.meals, ...newMeals],
      water: preview.water || rec.water,
      steps: preview.steps || rec.steps,
      notes: preview.notes || rec.notes,
      supplements: {
        magnesio: preview.supplements.magnesio || rec.supplements.magnesio,
        omega3Almuerzo: preview.supplements.omega3Almuerzo || rec.supplements.omega3Almuerzo,
        omega3Cena: preview.supplements.omega3Cena || rec.supplements.omega3Cena,
      },
    }))
    reset()
    onDone?.()
  }

  // ----- alimento suelto -----
  function alOnName(value: string) {
    const match = findFoodByName(foods, value)
    if (match) {
      const m = scaleFood(match, n(al.grams))
      setAl((p) => ({ ...p, name: value, foodId: match.id, kcal: String(m.kcal), protein: String(m.protein), fat: String(m.fat), carbs: String(m.carbs) }))
    } else {
      setAl((p) => ({ ...p, name: value, foodId: "" }))
    }
  }
  function alOnGrams(value: string) {
    if (al.foodId) {
      const food = foods.find((f) => f.id === al.foodId)
      if (food) {
        const m = scaleFood(food, n(value))
        setAl((p) => ({ ...p, grams: value, kcal: String(m.kcal), protein: String(m.protein), fat: String(m.fat), carbs: String(m.carbs) }))
        return
      }
    }
    setAl((p) => ({ ...p, grams: value }))
  }
  function alSaveFood() {
    const q = n(al.grams)
    if (!al.name.trim() || q <= 0) return
    const saved = addFood({
      name: al.name.trim(),
      kcal: Math.round((n(al.kcal) / q) * 100),
      protein: Math.round((n(al.protein) / q) * 100 * 10) / 10,
      fat: Math.round((n(al.fat) / q) * 100 * 10) / 10,
      carbs: Math.round((n(al.carbs) / q) * 100 * 10) / 10,
    })
    setAl((p) => ({ ...p, foodId: saved.id }))
  }
  function addAlimento() {
    if (!al.name.trim()) return
    const item: FoodItem = {
      id: uid(),
      name: al.name.trim(),
      qty: n(al.grams),
      kcal: Math.round(n(al.kcal)),
      protein: Math.round(n(al.protein) * 10) / 10,
      fat: Math.round(n(al.fat) * 10) / 10,
      carbs: Math.round(n(al.carbs) * 10) / 10,
    }
    addMeal({ id: uid(), photo: null, window: al.window, items: [item] })
  }

  // ----- receta -----
  const selRecipe = recipes.find((r) => r.id === rcId)
  const rcMacros = (() => {
    if (!selRecipe) return null
    const srv = Math.max(1, selRecipe.servings)
    return scaleTotals(recipeTotals(selRecipe), n(rcPorc) / srv)
  })()
  function addReceta() {
    if (!selRecipe || !rcMacros) return
    const item: FoodItem = {
      id: uid(),
      name: `${selRecipe.name} (${rcPorc} porc.)`,
      qty: 0,
      kcal: Math.round(rcMacros.kcal),
      protein: Math.round(rcMacros.protein),
      fat: Math.round(rcMacros.fat),
      carbs: Math.round(rcMacros.carbs * 10) / 10,
    }
    addMeal({ id: uid(), photo: selRecipe.photo, window: rcWindow, items: [item] })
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

  const alLinked = !!al.foodId
  const alCanSave = !alLinked && al.name.trim() !== "" && n(al.grams) > 0 && (n(al.kcal) > 0 || n(al.protein) > 0 || n(al.fat) > 0 || n(al.carbs) > 0)

  return (
    <div className="flex flex-col gap-3">
      <input ref={photoRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoInput} className="hidden" />
      <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.json,.txt,.md,text/plain,application/json" onChange={handleFileInput} className="hidden" />
      <datalist id="addfood-foods">
        {foods.map((f) => (
          <option key={f.id} value={f.name} />
        ))}
      </datalist>

      {/* Menú de acciones */}
      {!busy && (
        <div className="grid grid-cols-3 gap-2">
          <ActionButton icon={Apple} label="Alimento" highlight onClick={() => setMode("alimento")} />
          <ActionButton icon={ChefHat} label="Receta" highlight onClick={() => setMode("receta")} />
          <ActionButton icon={ClipboardPaste} label="Pegar de Claude" onClick={() => setPasteOpen(true)} />
          <ActionButton icon={Camera} label="Foto" onClick={() => photoRef.current?.click()} />
          <ActionButton icon={Paperclip} label="Archivo" onClick={() => fileRef.current?.click()} />
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
      )}

      {/* Alimento suelto */}
      {mode === "alimento" && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <PanelHeader icon={Apple} title="Agregar alimento" onClose={reset} />
          <div className="flex items-center gap-2">
            <input
              list="addfood-foods"
              autoFocus
              value={al.name}
              onChange={(e) => alOnName(e.target.value)}
              placeholder="Alimento (ej: Huevo, Palta…)"
              className="flex-1 rounded-md border border-input bg-background px-2.5 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              inputMode="decimal"
              value={al.grams}
              onChange={(e) => alOnGrams(e.target.value)}
              placeholder="g"
              className="w-16 rounded-md border border-input bg-background px-2 py-2 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="mt-2 grid grid-cols-4 gap-1.5">
            <MiniField label="Kcal" value={al.kcal} onChange={(v) => setAl((p) => ({ ...p, kcal: v, foodId: "" }))} readOnly={alLinked} />
            <MiniField label="Prot" value={al.protein} onChange={(v) => setAl((p) => ({ ...p, protein: v, foodId: "" }))} readOnly={alLinked} />
            <MiniField label="Gras" value={al.fat} onChange={(v) => setAl((p) => ({ ...p, fat: v, foodId: "" }))} readOnly={alLinked} />
            <MiniField label="Carbs" value={al.carbs} onChange={(v) => setAl((p) => ({ ...p, carbs: v, foodId: "" }))} readOnly={alLinked} />
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            {alLinked ? (
              <span className="flex items-center gap-1 text-[10px] font-medium text-success">
                <Zap className="size-3" /> Macros automáticos por gramos
              </span>
            ) : (
              <span className="text-[10px] text-muted-foreground">Alimento nuevo · cargá los macros</span>
            )}
            {alCanSave && (
              <button onClick={alSaveFood} className="flex items-center gap-1 text-[10px] font-medium text-primary">
                <Save className="size-3" /> Guardar alimento
              </button>
            )}
          </div>

          <WindowChips value={al.window} onChange={(w) => setAl((p) => ({ ...p, window: w }))} />

          <Button onClick={addAlimento} disabled={!al.name.trim()} className="mt-3 w-full">
            <Check className="size-4" /> Agregar al día
          </Button>
        </section>
      )}

      {/* Reutilizar receta */}
      {mode === "receta" && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <PanelHeader icon={ChefHat} title="Agregar receta" onClose={reset} />
          {recipes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Todavía no tenés recetas guardadas. Creá una en la sección Recetas.</p>
          ) : !selRecipe ? (
            <div className="flex max-h-60 flex-col gap-2 overflow-auto">
              {recipes.map((r) => {
                const t = recipeTotals(r)
                const srv = Math.max(1, r.servings)
                return (
                  <button
                    key={r.id}
                    onClick={() => setRcId(r.id)}
                    className="flex items-center gap-3 rounded-lg border border-border bg-background p-2.5 text-left hover:border-primary/50"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <CookingPot className="size-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.name}</p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        Porción: {Math.round(t.kcal / srv)} kcal · {Math.round((t.carbs / srv) * 10) / 10}C
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="font-medium">{selRecipe.name}</p>
                <button onClick={() => setRcId("")} className="text-xs text-primary">Cambiar</button>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Porciones:</span>
                <input
                  inputMode="decimal"
                  value={rcPorc}
                  onChange={(e) => setRcPorc(e.target.value)}
                  className="w-20 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-xs text-muted-foreground">de {selRecipe.servings}</span>
              </label>
              {rcMacros && (
                <div className="mt-2 rounded-lg bg-primary/10 p-3 text-center text-sm tabular-nums">
                  <span className="flex items-center justify-center gap-1 font-semibold text-primary">
                    <Zap className="size-4" /> {Math.round(rcMacros.kcal)} kcal
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(rcMacros.protein)}P · {Math.round(rcMacros.fat)}G · {Math.round(rcMacros.carbs * 10) / 10}C
                  </span>
                </div>
              )}
              <WindowChips value={rcWindow} onChange={setRcWindow} />
              <Button onClick={addReceta} disabled={n(rcPorc) <= 0} className="mt-3 w-full">
                <Check className="size-4" /> Agregar al día
              </Button>
            </div>
          )}
        </section>
      )}

      {/* Pegar texto de Claude */}
      {pasteOpen && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <PanelHeader icon={Sparkles} title="Pegar de Claude" onClose={reset} />
          <textarea
            autoFocus
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={6}
            placeholder="Pegá acá la respuesta de Claude (tabla, lista o JSON con los alimentos y macros)…"
            className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => setShowPrompt((s) => !s)}
            className="mt-2 flex w-full items-center justify-between rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground"
          >
            ¿Cómo pedírselo a Claude?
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
          <Button onClick={interpretPaste} disabled={!pasteText.trim()} className="mt-3 w-full">
            <Sparkles className="size-4" /> Interpretar
          </Button>
        </section>
      )}

      {/* Vista previa de importación */}
      {preview && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <PanelHeader icon={Check} title="Confirmar importación" onClose={reset} />
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Ventana de comida</label>
          <div className="mb-3 flex flex-wrap gap-2">
            {EATING_WINDOWS.map((w) => (
              <button
                key={w.key}
                onClick={() => setPreviewWindow(w.key)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  previewWindow === w.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {w.label}
              </button>
            ))}
          </div>
          {(preview.water > 0 || preview.steps > 0) && (
            <p className="mb-2 text-xs text-muted-foreground">
              También se detectó:
              {preview.water ? ` ${preview.water} ml de agua` : ""}
              {preview.water && preview.steps ? " ·" : ""}
              {preview.steps ? ` ${preview.steps} pasos` : ""}
            </p>
          )}
          {preview.items.length > 0 ? (
            <ul className="mb-3 max-h-52 space-y-1 overflow-auto">
              {preview.items.map((it: FoodItem) => (
                <li key={it.id} className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5 text-sm">
                  <span className="min-w-0 flex-1 truncate">{it.name}</span>
                  <span className="shrink-0 tabular-nums text-xs text-muted-foreground">
                    {Math.round(it.kcal)}kcal · {Math.round(it.carbs * 10) / 10}C
                  </span>
                  <button onClick={() => removePreviewItem(it.id)} aria-label="Quitar" className="shrink-0 rounded p-1 text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-3 text-sm text-muted-foreground">Sin alimentos, solo se actualizarán agua/pasos.</p>
          )}
          <div className="flex gap-2">
            <Button onClick={confirmImport} className="flex-1">
              <Check className="size-4" /> Agregar al día
            </Button>
            <Button variant="secondary" onClick={reset} className="flex-1">
              Cancelar
            </Button>
          </div>
        </section>
      )}

      {/* Formulario manual (foto) */}
      {showForm && <MealForm photo={pendingPhoto} onSubmit={addMeal} onCancel={reset} />}
    </div>
  )
}

function PanelHeader({ icon: Icon, title, onClose }: { icon: typeof Apple; title: string; onClose: () => void }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="flex items-center gap-2 font-semibold text-accent">
        <Icon className="size-5" /> {title}
      </h3>
      <button onClick={onClose} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
        <X className="size-5" />
      </button>
    </div>
  )
}

function WindowChips({ value, onChange }: { value: string; onChange: (w: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {EATING_WINDOWS.map((w) => (
        <button
          key={w.key}
          onClick={() => onChange(w.key)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            value === w.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {w.label}
        </button>
      ))}
    </div>
  )
}

function MiniField({ label, value, onChange, readOnly }: { label: string; value: string; onChange: (v: string) => void; readOnly?: boolean }) {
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

function ActionButton({ icon: Icon, label, onClick, highlight }: { icon: typeof Camera; label: string; onClick: () => void; highlight?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex h-20 flex-col items-center justify-center gap-1.5 rounded-xl border p-2 text-center text-xs font-medium transition-colors active:scale-[0.98]",
        highlight ? "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15" : "border-border bg-card text-foreground hover:border-primary/50",
      )}
    >
      <Icon className="size-6" />
      <span className="leading-tight text-balance">{label}</span>
    </button>
  )
}
