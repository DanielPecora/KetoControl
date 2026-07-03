"use client"

import { useState } from "react"
import {
  ChefHat,
  Plus,
  Trash2,
  ChevronLeft,
  Calculator,
  Scale,
  CheckCircle2,
  CookingPot,
  Copy,
  Sparkles,
  Search,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { RecipeEditor } from "@/components/recipe-editor"
import { type DayRecord, type Meal, EATING_WINDOWS, uid } from "@/lib/keto-data"
import {
  type Recipe,
  recipeTotals,
  recipeWeight,
  scaleTotals,
  minMealPortion,
  MIN_MEAL_PROTEIN,
  MIN_MEAL_KCAL,
} from "@/lib/recipes"
import { useRecipes } from "@/lib/use-recipes"
import { isBuiltinRecipe } from "@/lib/default-recipes"
import { macroPercents, ketoLevel, KETO_LEVEL_META } from "@/lib/keto-foods"
import { PortionStepper, formatPortion } from "@/components/portion-stepper"
import { cn } from "@/lib/utils"

type Props = {
  userId: string
  today: string
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
}

// objetivo calórico por comida (del plan)
const MEAL_TARGETS: { key: string; label: string; kcal: number }[] = [
  { key: "desayuno", label: "Desayuno", kcal: 380 },
  { key: "almuerzo", label: "Almuerzo", kcal: 520 },
  { key: "merienda", label: "Merienda", kcal: 200 },
  { key: "cena", label: "Cena", kcal: 520 },
]

export function TabRecetas({ userId, today, updateDay }: Props) {
  const { recipes, ready, addRecipe, removeRecipe } = useRecipes(userId)
  const [adding, setAdding] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // quick-add desde la lista
  const [quickId, setQuickId] = useState<string | null>(null)
  const [qPorc, setQPorc] = useState(1)
  const [qWindow, setQWindow] = useState("almuerzo")
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [showBuiltin, setShowBuiltin] = useState(false)

  const selected = recipes.find((r) => r.id === selectedId) ?? null

  function quickAdd(r: Recipe) {
    const srv = Math.max(1, r.servings)
    const m = scaleTotals(recipeTotals(r), qPorc / srv)
    const item = {
      id: uid(),
      name: `${r.name} (${formatPortion(qPorc)} porc.)`,
      qty: 0,
      kcal: Math.round(m.kcal),
      protein: Math.round(m.protein),
      fat: Math.round(m.fat),
      carbs: Math.round(m.carbs * 10) / 10,
    }
    const meal: Meal = { id: uid(), photo: r.photo, window: qWindow, items: [item] }
    updateDay(today, (rec) => ({ ...rec, meals: [...rec.meals, meal] }))
    setQuickId(null)
    setJustAdded(r.id)
    setTimeout(() => setJustAdded(null), 2000)
  }

  // copia una receta de la app a "mis recetas" (editable/borrable)
  function copyRecipe(r: Recipe) {
    addRecipe({
      ...r,
      id: uid(),
      createdAt: today,
      ingredients: r.ingredients.map((it) => ({ ...it, id: uid() })),
    })
    setSelectedId(null)
  }

  if (!ready) return <div className="p-4 text-sm text-muted-foreground">Cargando…</div>

  if (selected) {
    return (
      <RecipeDetail
        recipe={selected}
        today={today}
        updateDay={updateDay}
        builtin={isBuiltinRecipe(selected.id)}
        onCopy={() => copyRecipe(selected)}
        onBack={() => setSelectedId(null)}
        onDelete={() => {
          removeRecipe(selected.id)
          setSelectedId(null)
        }}
      />
    )
  }

  const q = search.trim().toLowerCase()
  const match = (r: Recipe) =>
    !q || r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.name.toLowerCase().includes(q))
  const userRecipes = recipes.filter((r) => !isBuiltinRecipe(r.id) && match(r))
  const builtinRecipes = recipes.filter((r) => isBuiltinRecipe(r.id) && match(r))
  const builtinOpen = q !== "" || showBuiltin || userRecipes.length === 0

  function renderCard(r: Recipe) {
    const t = recipeTotals(r)
    const srv = Math.max(1, r.servings)
    const builtin = isBuiltinRecipe(r.id)
    return (
      <article key={r.id} className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-stretch">
          <button onClick={() => setSelectedId(r.id)} className="flex flex-1 gap-3 p-3 text-left active:scale-[0.99]">
            {r.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.photo} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
            ) : (
              <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted">
                <CookingPot className="size-6 text-muted-foreground" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 font-semibold">
                <span className="truncate">{r.name}</span>
                {builtin && (
                  <span className="shrink-0 rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent">
                    App
                  </span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {r.servings} {r.servings === 1 ? "porción" : "porciones"} · {r.ingredients.length} ingred.
              </p>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                Porción: {Math.round(t.kcal / srv)} kcal · {Math.round(t.protein / srv)}P ·{" "}
                {Math.round((t.carbs / srv) * 10) / 10}C
              </p>
            </div>
          </button>
          <button
            onClick={() => {
              setQuickId(quickId === r.id ? null : r.id)
              setQPorc(1)
            }}
            aria-label="Agregar a hoy"
            className={cn(
              "flex w-14 shrink-0 flex-col items-center justify-center gap-0.5 border-l border-border text-[10px] font-medium transition-colors",
              justAdded === r.id ? "bg-success/15 text-success" : "text-primary hover:bg-muted",
            )}
          >
            {justAdded === r.id ? <CheckCircle2 className="size-5" /> : <Plus className="size-5" />}
            {justAdded === r.id ? "Listo" : "A hoy"}
          </button>
        </div>

        {quickId === r.id && (
          <div className="border-t border-border bg-background/40 p-3">
            <p className="mb-1.5 text-center text-xs text-muted-foreground">Porciones</p>
            <PortionStepper value={qPorc} onChange={setQPorc} suffix="porc." />
            <p className="mt-1.5 text-center text-xs tabular-nums text-muted-foreground">
              = {Math.round((t.kcal / srv) * qPorc)} kcal
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {EATING_WINDOWS.map((w) => (
                <button
                  key={w.key}
                  onClick={() => setQWindow(w.key)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                    qWindow === w.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {w.label}
                </button>
              ))}
            </div>
            <Button onClick={() => quickAdd(r)} disabled={qPorc <= 0} size="sm" className="mt-2 w-full">
              <Plus className="size-4" /> Agregar al día
            </Button>
          </div>
        )}
      </article>
    )
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <ChefHat className="size-5 text-primary" /> Recetas
        </h1>
        <p className="text-sm text-muted-foreground">Cargá recetas y calculá tu porción justa</p>
      </header>

      {adding ? (
        <RecipeEditor
          userId={userId}
          onCancel={() => setAdding(false)}
          onSave={(r) => {
            addRecipe(r)
            setAdding(false)
          }}
        />
      ) : (
        <Button onClick={() => setAdding(true)} size="lg" className="h-14 w-full text-base">
          <Plus className="size-5" /> Agregar receta
        </Button>
      )}

      {/* Buscador */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar receta o ingrediente…"
          className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Tus recetas */}
      {userRecipes.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Tus recetas</h2>
          {userRecipes.map(renderCard)}
        </section>
      )}

      {/* Recetas de la app (colapsable) */}
      {builtinRecipes.length > 0 && (
        <section className="flex flex-col gap-3">
          <button
            onClick={() => setShowBuiltin((s) => !s)}
            className="flex items-center justify-between text-sm font-semibold text-muted-foreground"
          >
            <span>Recetas de la app ({builtinRecipes.length})</span>
            <ChevronDown className={cn("size-4 transition-transform", builtinOpen && "rotate-180")} />
          </button>
          {builtinOpen && builtinRecipes.map(renderCard)}
        </section>
      )}

      {userRecipes.length === 0 && builtinRecipes.length === 0 && (
        <p className="px-2 text-center text-sm text-muted-foreground">
          {search ? `Sin resultados para “${search}”.` : "Todavía no hay recetas."}
        </p>
      )}
    </div>
  )
}

function RecipeDetail({
  recipe,
  today,
  updateDay,
  builtin,
  onCopy,
  onBack,
  onDelete,
}: {
  recipe: Recipe
  today: string
  updateDay: Props["updateDay"]
  builtin: boolean
  onCopy: () => void
  onBack: () => void
  onDelete: () => void
}) {
  const total = recipeTotals(recipe)
  const weight = recipeWeight(recipe)
  const srv = Math.max(1, recipe.servings)

  // análisis de distribución de macros + nivel keto
  const mp = macroPercents(total)
  const carbsPer100 = weight > 0 ? (total.carbs / weight) * 100 : total.carbs / srv
  const meta = KETO_LEVEL_META[ketoLevel({ carbs: carbsPer100 })]
  const ketoBadge =
    meta.tone === "success"
      ? "bg-success/15 text-success"
      : meta.tone === "warning"
        ? "bg-warning/15 text-warning"
        : "bg-destructive/15 text-destructive"

  const [targetKcal, setTargetKcal] = useState(MEAL_TARGETS[1].kcal)
  const [window_, setWindow] = useState("almuerzo")
  const [added, setAdded] = useState(false)

  const factor = total.kcal > 0 ? targetKcal / total.kcal : 0
  const scaled = scaleTotals(total, factor)
  const grams = Math.round(weight * factor)
  const servingsEaten = Math.round(factor * srv * 10) / 10
  const pct = Math.round(factor * 100)

  // porción mínima para que cuente como comida del plan
  const minInfo = minMealPortion(recipe)
  const minF = Math.min(minInfo.factor, 1)
  const minMacros = scaleTotals(total, minF)
  const minGrams = Math.round(weight * minF)
  const minServings = Math.round(minF * srv * 10) / 10

  function addToToday() {
    const item = {
      id: uid(),
      name: `${recipe.name} (porción)`,
      qty: grams,
      kcal: Math.round(scaled.kcal),
      protein: Math.round(scaled.protein),
      fat: Math.round(scaled.fat),
      carbs: Math.round(scaled.carbs * 10) / 10,
    }
    const meal: Meal = { id: uid(), photo: recipe.photo, window: window_, items: [item] }
    updateDay(today, (rec) => ({ ...rec, meals: [...rec.meals, meal] }))
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  return (
    <div>
      <button
        onClick={onBack}
        className="sticky top-0 z-10 flex w-full items-center gap-1.5 border-b border-border bg-background/95 px-4 py-3 text-sm font-medium text-primary backdrop-blur"
      >
        <ChevronLeft className="size-4" /> Recetas
      </button>

      <div className="flex flex-col gap-4 p-4">
        {recipe.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={recipe.photo} alt={recipe.name} className="h-48 w-full rounded-xl object-cover" />
        )}

        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold">{recipe.name}</h1>
            <p className="text-sm text-muted-foreground">
              Rinde {recipe.servings} {recipe.servings === 1 ? "porción" : "porciones"}
              {weight > 0 ? ` · ~${weight} g totales` : ""}
            </p>
          </div>
          {builtin ? (
            <button onClick={onCopy} className="flex shrink-0 items-center gap-1 rounded-lg bg-accent/15 px-2 py-1.5 text-xs font-medium text-accent">
              <Copy className="size-4" /> Copiar
            </button>
          ) : (
            <button onClick={onDelete} aria-label="Eliminar receta" className="rounded p-1.5 text-muted-foreground hover:text-destructive">
              <Trash2 className="size-5" />
            </button>
          )}
        </div>

        {builtin && (
          <p className="flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 shrink-0 text-accent" /> Receta de la app. Copiala a “mis recetas” para editarla.
          </p>
        )}

        {/* Distribución de macros */}
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground">Distribución de macros</h2>
            <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", ketoBadge)}>{meta.label}</span>
          </div>
          <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
            <div className="bg-accent" style={{ width: `${mp.fat}%` }} />
            <div className="bg-primary" style={{ width: `${mp.protein}%` }} />
            <div className="bg-destructive" style={{ width: `${mp.carbs}%` }} />
          </div>
          <div className="mt-1.5 flex gap-3 text-[11px] tabular-nums text-muted-foreground">
            <span>Grasa {mp.fat}%</span>
            <span>Prot {mp.protein}%</span>
            <span>Carbs {mp.carbs}%</span>
          </div>
        </section>

        {/* Macros totales y por porción */}
        <section className="grid grid-cols-2 gap-3">
          <MacroCard title="Receta completa" t={total} />
          <MacroCard title={`Por porción (${srv})`} t={scaleTotals(total, 1 / srv)} accent />
        </section>

        {/* Porción mínima para que cuente como comida */}
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <Scale className="size-4 text-primary" /> Porción mínima recomendada
          </h2>
          <p className="mb-2 text-xs text-muted-foreground">
            Lo mínimo para que cuente como comida del plan: ≥{MIN_MEAL_PROTEIN} g de proteína y ≥{MIN_MEAL_KCAL} kcal.
          </p>
          {!minInfo.computable ? (
            <p className="text-sm text-muted-foreground">Faltan datos de proteína/calorías para calcularlo.</p>
          ) : minInfo.reaches ? (
            <div className="rounded-lg bg-primary/10 p-3">
              <p className="text-lg font-bold text-primary">
                {weight > 0 ? `${minGrams} g` : `${minServings} porción`}
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  {weight > 0 ? `· ~${minServings} porción` : ""}
                </span>
              </p>
              <p className="text-sm tabular-nums text-muted-foreground">
                {Math.round(minMacros.kcal)} kcal · {Math.round(minMacros.protein)}P · {Math.round(minMacros.fat)}G ·{" "}
                {Math.round(minMacros.carbs * 10) / 10}C
              </p>
            </div>
          ) : (
            <p className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-foreground">
              Ni la receta entera llega al mínimo de una comida ({Math.round(total.protein)}g proteína ·{" "}
              {Math.round(total.kcal)} kcal). Convendría comerla completa y sumar algo (ej. más proteína).
            </p>
          )}
        </section>

        {/* Ingredientes */}
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <h2 className="border-b border-border p-3 text-sm font-semibold text-muted-foreground">Ingredientes</h2>
          <ul>
            {recipe.ingredients.map((it) => (
              <li key={it.id} className="flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2 text-sm last:border-0">
                <span className="min-w-0 flex-1 truncate">
                  {it.name}
                  {it.qty ? <span className="text-muted-foreground"> · {it.qty}g</span> : ""}
                </span>
                <span className="shrink-0 tabular-nums text-xs text-muted-foreground">
                  {Math.round(it.kcal)}kcal · {Math.round(it.carbs * 10) / 10}C
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Calculadora de porción */}
        <section className="rounded-xl border border-accent/40 bg-card p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Calculator className="size-4 text-accent" /> ¿Cuánto necesito comer?
          </h2>

          <span className="mb-1 block text-xs font-medium text-muted-foreground">Para tu objetivo de…</span>
          <div className="mb-3 flex flex-wrap gap-2">
            {MEAL_TARGETS.map((m) => (
              <button
                key={m.key}
                onClick={() => {
                  setTargetKcal(m.kcal)
                  setWindow(m.key)
                }}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  targetKcal === m.kcal && window_ === m.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {m.label} ({m.kcal})
              </button>
            ))}
          </div>

          <label className="mb-3 flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">o kcal objetivo:</span>
            <input
              inputMode="numeric"
              value={targetKcal}
              onChange={(e) => setTargetKcal(Math.max(0, Number(e.target.value) || 0))}
              className="w-24 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          {total.kcal > 0 ? (
            <>
              <div className="rounded-lg bg-primary/10 p-3 text-center">
                <p className="text-xs text-muted-foreground">Tu porción</p>
                <p className="mt-0.5 flex items-center justify-center gap-2 text-xl font-bold text-primary">
                  <Scale className="size-5" />
                  {weight > 0 ? `${grams} g` : `${servingsEaten} porción`}
                </p>
                <p className="text-xs text-muted-foreground">
                  {pct}% de la receta{weight > 0 ? ` · ≈ ${servingsEaten} porción` : ""}
                </p>
                <p className="mt-2 text-sm tabular-nums">
                  {Math.round(scaled.kcal)} kcal · {Math.round(scaled.protein)}P · {Math.round(scaled.fat)}G ·{" "}
                  {Math.round(scaled.carbs * 10) / 10}C
                </p>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <select
                  value={window_}
                  onChange={(e) => setWindow(e.target.value)}
                  className="rounded-md border border-input bg-background px-2.5 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                >
                  {EATING_WINDOWS.map((w) => (
                    <option key={w.key} value={w.key}>
                      {w.label}
                    </option>
                  ))}
                </select>
                <Button onClick={addToToday} className="flex-1">
                  {added ? <CheckCircle2 className="size-4" /> : <Plus className="size-4" />}
                  {added ? "Agregado a Hoy" : "Agregar a Hoy"}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Esta receta no tiene calorías cargadas, así que no puedo calcular la porción.
            </p>
          )}
        </section>

        {recipe.instructions && (
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Preparación</h2>
            <p className="whitespace-pre-wrap text-sm text-foreground">{recipe.instructions}</p>
          </section>
        )}
      </div>
    </div>
  )
}

function MacroCard({ title, t, accent }: { title: string; t: { kcal: number; protein: number; fat: number; carbs: number }; accent?: boolean }) {
  return (
    <div className={cn("rounded-xl border p-3", accent ? "border-primary/40 bg-primary/5" : "border-border bg-card")}>
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className={cn("mt-1 text-lg font-bold tabular-nums", accent && "text-primary")}>{Math.round(t.kcal)} kcal</p>
      <p className="text-xs tabular-nums text-muted-foreground">
        {Math.round(t.protein)}P · {Math.round(t.fat)}G · {Math.round(t.carbs * 10) / 10}C
      </p>
    </div>
  )
}
