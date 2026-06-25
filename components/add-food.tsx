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
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MealForm } from "@/components/meal-form"
import {
  type DayRecord,
  type Meal,
  type FoodItem,
  EATING_WINDOWS,
  uid,
} from "@/lib/keto-data"
import {
  parseClaudeText,
  parseImportFile,
  isImageFile,
  type ParsedImport,
} from "@/lib/import-utils"
import { cn } from "@/lib/utils"

type Props = {
  date: string
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
  onDone?: () => void // se llama al agregar (para cerrar la hoja del botón flotante)
}

// Prompt sugerido para que Claude devuelva datos fáciles de importar
const CLAUDE_PROMPT = `Te paso la foto de mi comida. Analizala y devolvé SOLO una tabla con estas columnas:
Alimento | Cantidad | Calorías | Proteína | Grasa | Carbs netos
UNA FILA POR CADA ALIMENTO que veas en el plato, con valores numéricos sin unidades. Sin texto extra.`

export function AddFood({ date, updateDay, onDone }: Props) {
  const photoRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState("")
  const [showPrompt, setShowPrompt] = useState(false)
  const [copied, setCopied] = useState(false)
  const [preview, setPreview] = useState<ParsedImport | null>(null)
  const [previewWindow, setPreviewWindow] = useState<string>("almuerzo")
  const [error, setError] = useState<string | null>(null)

  const busy = showForm || pasteOpen || !!preview

  function reset() {
    setPendingPhoto(null)
    setShowForm(false)
    setPasteOpen(false)
    setPasteText("")
    setPreview(null)
    setError(null)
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
    // cada alimento entra como su propio ítem suelto (un registro por alimento)
    const newMeals: Meal[] = preview.items.map((it) => ({
      id: uid(),
      photo: null,
      window: previewWindow,
      items: [it],
    }))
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
    <div className="flex flex-col gap-3">
      <input ref={photoRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoInput} className="hidden" />
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv,.json,.txt,.md,text/plain,application/json"
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Menú de acciones */}
      {!busy && (
        <div className="grid grid-cols-3 gap-2">
          <ActionButton icon={Camera} label="Foto" onClick={() => photoRef.current?.click()} />
          <ActionButton icon={ClipboardPaste} label="Pegar de Claude" highlight onClick={() => setPasteOpen(true)} />
          <ActionButton icon={Paperclip} label="Archivo" onClick={() => fileRef.current?.click()} />
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
      )}

      {/* Pegar texto de Claude */}
      {pasteOpen && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-accent">
              <Sparkles className="size-5" /> Pegar de Claude
            </h3>
            <button onClick={reset} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
              <X className="size-5" />
            </button>
          </div>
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

      {/* Vista previa de importación (archivo o texto) */}
      {preview && (
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-accent">
              <Check className="size-5" /> Confirmar importación
            </h3>
            <button onClick={reset} aria-label="Cancelar" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
              <X className="size-5" />
            </button>
          </div>

          {/* Ventana de comida */}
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
                  <button
                    onClick={() => removePreviewItem(it.id)}
                    aria-label="Quitar"
                    className="shrink-0 rounded p-1 text-muted-foreground hover:text-destructive"
                  >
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
      {showForm && (
        <MealForm photo={pendingPhoto} onSubmit={addMeal} onCancel={reset} />
      )}
    </div>
  )
}

function ActionButton({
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
        "flex h-20 flex-col items-center justify-center gap-1.5 rounded-xl border p-2 text-center text-xs font-medium transition-colors active:scale-[0.98]",
        highlight
          ? "border-accent/50 bg-accent/10 text-accent hover:bg-accent/15"
          : "border-border bg-card text-foreground hover:border-primary/50",
      )}
    >
      <Icon className="size-6" />
      <span className="leading-tight text-balance">{label}</span>
    </button>
  )
}
