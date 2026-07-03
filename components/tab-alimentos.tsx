"use client"

import { useState } from "react"
import { Apple, Check, X, Search } from "lucide-react"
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
import { foodUnit } from "@/lib/foods"
import { cn } from "@/lib/utils"

type View = "base" | "plan" | "listas"
const PLAN_GROUPS: FoodRef["group"][] = ["Proteínas", "Grasas", "Verduras keto"]

export function TabAlimentos() {
  const [view, setView] = useState<View>("base")
  const [cat, setCat] = useState<string>("Todas")
  const [q, setQ] = useState("")
  const [planGroup, setPlanGroup] = useState<FoodRef["group"]>("Proteínas")

  const cats = ["Todas", ...KETO_CATEGORIES]
  const query = q.trim().toLowerCase()
  const filtered = KETO_FOODS_DB.filter(
    (f) => (cat === "Todas" || f.category === cat) && (!query || f.name.toLowerCase().includes(query)),
  )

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

          {/* Leyenda */}
          <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
            <Dot cls="bg-accent" txt="Grasa" />
            <Dot cls="bg-primary" txt="Proteína" />
            <Dot cls="bg-destructive" txt="Carbs" />
            <span className="text-muted-foreground/70">· 100 g y porción · carbs netos</span>
          </div>

          {/* Lista */}
          <section className="flex flex-col gap-2">
            {filtered.map((f) => (
              <FoodCard key={f.name} f={f} />
            ))}
            {filtered.length === 0 && (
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
          <p className="px-1 text-xs text-muted-foreground">Porciones del plan de Macarena. Carbs = netos.</p>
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

function FoodCard({ f }: { f: KetoFood }) {
  const p = macroPercents(f)
  const pm = portionMacros(f)
  const lvl = ketoLevel(f)
  const meta = KETO_LEVEL_META[lvl]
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
