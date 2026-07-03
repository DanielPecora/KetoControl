"use client"

import { useState } from "react"
import { Apple, Check, X, Search, Plus, CheckCircle2 } from "lucide-react"
import { FOOD_DB, type FoodRef, KETO_ALLOWED, KETO_FORBIDDEN } from "@/lib/plan-data"
import {
  KETO_FOODS_DB,
  KETO_CATEGORIES,
  macroPercents,
  portionMacros,
  ketoLevel,
  KETO_LEVEL_META,
  type KetoFood,
} from "@/lib/keto-foods"
import { foodUnit, scaleFood } from "@/lib/foods"
import { type DayRecord, type FoodItem, EATING_WINDOWS, uid } from "@/lib/keto-data"
import { PortionStepper } from "@/components/portion-stepper"
import { cn } from "@/lib/utils"

type View = "base" | "plan" | "listas"
const PLAN_GROUPS: FoodRef["group"][] = ["Proteínas", "Grasas", "Verduras keto"]

const LEVELS = [
  { key: "todos", label: "Todos" },
  { key: "keto", label: "Keto" },
  { key: "moderado", label: "Moderado" },
  { key: "evitar", label: "Con cuidado" },
] as const
type LevelKey = (typeof LEVELS)[number]["key"]

const SORTS = [
  { key: "az", label: "A-Z" },
  { key: "carbs", label: "Menos carbs" },
  { key: "fat", label: "Más grasa" },
  { key: "kcal", label: "Menos kcal" },
] as const
type SortKey = (typeof SORTS)[number]["key"]

const MAX_SHOWN = 60

type Props = {
  today: string
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
}

export function TabAlimentos({ today, updateDay }: Props) {
  const [view, setView] = useState<View>("base")
  const [cat, setCat] = useState<string>("Todas")
  const [q, setQ] = useState("")
  const [level, setLevel] = useState<LevelKey>("todos")
  const [sort, setSort] = useState<SortKey>("az")
  const [planGroup, setPlanGroup] = useState<FoodRef["group"]>("Proteínas")

  function addToDay(f: KetoFood, grams: number, window_: string) {
    const m = scaleFood(f, grams)
    const item: FoodItem = { id: uid(), name: f.name, qty: grams, kcal: m.kcal, protein: m.protein, fat: m.fat, carbs: m.carbs }
    updateDay(today, (rec) => ({ ...rec, meals: [...rec.meals, { id: uid(), photo: null, window: window_, items: [item] }] }))
  }

  const cats = ["Todas", ...KETO_CATEGORIES]
  const query = q.trim().toLowerCase()
  const matched = KETO_FOODS_DB.filter(
    (f) =>
      (cat === "Todas" || f.category === cat) &&
      (level === "todos" || ketoLevel(f) === level) &&
      (!query || f.name.toLowerCase().includes(query) || f.category.toLowerCase().includes(query)),
  )
  const sorted = [...matched].sort((a, b) => {
    if (sort === "carbs") return a.carbs - b.carbs
    if (sort === "fat") return b.fat - a.fat
    if (sort === "kcal") return a.kcal - b.kcal
    return a.name.localeCompare(b.name)
  })
  const filtered = sorted.slice(0, MAX_SHOWN)

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <Apple className="size-5 text-primary" /> Alimentos keto
        </h1>
        <p className="text-sm text-muted-foreground">Proporción de macros y qué tan keto es cada uno</p>
      </header>

      {/* Switch de vista */}
      <div className="grid grid-cols-3 gap-2">
        <SwitchBtn active={view === "base"} onClick={() => setView("base")} label="Base keto" />
        <SwitchBtn active={view === "plan"} onClick={() => setView("plan")} label="Plan" />
        <SwitchBtn active={view === "listas"} onClick={() => setView("listas")} label="Sí / No" />
      </div>

      {view === "base" && (
        <>
          {/* Buscar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar alimento…"
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Categorías */}
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  cat === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Nivel keto + orden */}
          <div className="flex flex-wrap items-center gap-2">
            {LEVELS.map((l) => (
              <button
                key={l.key}
                onClick={() => setLevel(l.key)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  level === l.key ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {l.label}
              </button>
            ))}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="ml-auto rounded-md border border-input bg-background px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-ring"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Leyenda */}
          <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
            <Dot cls="bg-accent" txt="Grasa" />
            <Dot cls="bg-primary" txt="Proteína" />
            <Dot cls="bg-destructive" txt="Carbs" />
            <span className="text-muted-foreground/70">· 100 g y porción · carbs netos</span>
          </div>

          {/* Lista */}
          <section className="flex flex-col gap-2">
            {matched.length > 0 && (
              <p className="text-[11px] text-muted-foreground">
                {matched.length > MAX_SHOWN
                  ? `Mostrando ${MAX_SHOWN} de ${matched.length} · afiná la búsqueda o el filtro`
                  : `${matched.length} ${matched.length === 1 ? "alimento" : "alimentos"}`}
              </p>
            )}
            {filtered.map((f) => (
              <FoodCard key={f.name} f={f} onAdd={addToDay} />
            ))}
            {matched.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">Sin resultados.</p>
            )}
          </section>
        </>
      )}

      {view === "plan" && (
        <>
          <div className="flex flex-wrap gap-2">
            {PLAN_GROUPS.map((g) => (
              <button
                key={g}
                onClick={() => setPlanGroup(g)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  planGroup === g ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {g}
              </button>
            ))}
          </div>
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="p-2 text-left font-medium">Alimento</th>
                  <th className="p-2 text-right font-medium">Porc.</th>
                  <th className="p-2 text-right font-medium">Kcal</th>
                  <th className="p-2 text-right font-medium">Prot</th>
                  <th className="p-2 text-right font-medium">Gras</th>
                  <th className="p-2 text-right font-medium">Carbs</th>
                </tr>
              </thead>
              <tbody>
                {FOOD_DB.filter((f) => f.group === planGroup).map((f) => (
                  <tr key={f.name} className="border-b border-border/50 tabular-nums">
                    <td className="p-2 text-left">{f.name}</td>
                    <td className="p-2 text-right text-muted-foreground">{f.portion}g</td>
                    <td className="p-2 text-right">{f.kcal}</td>
                    <td className="p-2 text-right">{f.protein}</td>
                    <td className="p-2 text-right">{f.fat}</td>
                    <td className="p-2 text-right">{f.carbs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p className="px-1 text-xs text-muted-foreground">Porciones de referencia del plan. Carbs = netos.</p>
        </>
      )}

      {view === "listas" && (
        <>
          <section className="rounded-xl border border-success/40 bg-success/5 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-success">
              <Check className="size-4" /> Permitidos
            </h2>
            <div className="flex flex-col gap-2">
              {KETO_ALLOWED.map((a) => (
                <div key={a.group} className="rounded-lg bg-background p-3">
                  <p className="text-sm font-medium text-foreground">{a.group}</p>
                  <p className="text-xs text-muted-foreground">{a.detail}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-destructive">
              <X className="size-4" /> Evitar
            </h2>
            <div className="flex flex-col gap-2">
              {KETO_FORBIDDEN.map((f) => (
                <div key={f.group} className="rounded-lg bg-background p-3">
                  <p className="text-sm font-medium text-foreground">{f.group}</p>
                  <p className="text-xs text-muted-foreground">{f.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function FoodCard({ f, onAdd }: { f: KetoFood; onAdd: (f: KetoFood, grams: number, window: string) => void }) {
  const p = macroPercents(f)
  const pm = portionMacros(f)
  const lvl = ketoLevel(f)
  const meta = KETO_LEVEL_META[lvl]
  const [open, setOpen] = useState(false)
  const [grams, setGrams] = useState(f.portion || 100)
  const [win, setWin] = useState("almuerzo")
  const [added, setAdded] = useState(false)
  const scaled = scaleFood(f, grams)
  function confirm() {
    onAdd(f, grams, win)
    setOpen(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }
  const badge =
    meta.tone === "success"
      ? "bg-success/15 text-success"
      : meta.tone === "warning"
        ? "bg-warning/15 text-warning"
        : "bg-destructive/15 text-destructive"

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{f.name}</span>
        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold", badge)}>{meta.label}</span>
      </div>
      <div className="mt-0.5 flex items-center justify-between text-xs tabular-nums text-muted-foreground">
        <span>{f.kcal} kcal/100g</span>
        <span>
          G {f.fat} · P {f.protein} · C {f.carbs}
        </span>
      </div>
      {/* porción típica */}
      <div className="mt-1.5 flex items-center justify-between rounded-md bg-background px-2 py-1 text-[11px] tabular-nums">
        <span className="text-muted-foreground">
          Porción: <span className="font-medium text-foreground">{f.portionLabel}</span> ({f.portion}
          {foodUnit(f.name)})
        </span>
        <span className="font-semibold text-primary">
          {pm.kcal} kcal · {pm.carbs}C
        </span>
      </div>
      {/* barra de proporción de macros */}
      <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-muted">
        <div className="bg-accent" style={{ width: `${p.fat}%` }} />
        <div className="bg-primary" style={{ width: `${p.protein}%` }} />
        <div className="bg-destructive" style={{ width: `${p.carbs}%` }} />
      </div>
      <div className="mt-1 flex gap-3 text-[10px] tabular-nums text-muted-foreground">
        <span>Grasa {p.fat}%</span>
        <span>Prot {p.protein}%</span>
        <span>Carbs {p.carbs}%</span>
      </div>

      {/* Agregar a hoy */}
      <div className="mt-2 flex justify-end">
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
            added ? "bg-success/15 text-success" : "bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          {added ? <CheckCircle2 className="size-4" /> : <Plus className="size-4" />}
          {added ? "Agregado" : "A hoy"}
        </button>
      </div>
      {open && (
        <div className="mt-2 rounded-lg border border-border bg-background p-2.5">
          <p className="mb-1 text-center text-[11px] text-muted-foreground">Cantidad</p>
          <PortionStepper value={grams} onChange={setGrams} step={10} min={0} suffix={foodUnit(f.name)} size="sm" />
          <p className="mt-1 text-center text-[11px] tabular-nums text-muted-foreground">
            {scaled.kcal} kcal · {scaled.protein}P · {scaled.carbs}C
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {EATING_WINDOWS.map((w) => (
              <button
                key={w.key}
                onClick={() => setWin(w.key)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  win === w.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {w.label}
              </button>
            ))}
          </div>
          <button
            onClick={confirm}
            className="mt-2 w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground active:scale-95"
          >
            Agregar al día
          </button>
        </div>
      )}
    </div>
  )
}

function SwitchBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
        active ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground",
      )}
    >
      {label}
    </button>
  )
}

function Dot({ cls, txt }: { cls: string; txt: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-2.5 rounded-full", cls)} /> {txt}
    </span>
  )
}
