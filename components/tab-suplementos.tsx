"use client"

import { useState } from "react"
import { Pill, Info, Check, ShoppingBag, Home, Pencil, X, Plus, Trash2 } from "lucide-react"
import { SUPPLEMENTS_NOTE, SUPPLEMENTS_SHOPPING } from "@/lib/plan-data"
import { type PlanData, type PlanSupplement } from "@/lib/plan-defaults"
import { cn } from "@/lib/utils"

type Props = { plan: PlanData; updatePlan: (next: PlanData) => void }

function emptySupplement(): PlanSupplement {
  return { name: "", marca: "", dosis: "", cuando: "", porque: "", semanas: "" }
}

const FIELDS: { key: keyof PlanSupplement; label: string }[] = [
  { key: "name", label: "Nombre" },
  { key: "marca", label: "Marca" },
  { key: "dosis", label: "Dosis" },
  { key: "cuando", label: "Cuándo" },
  { key: "porque", label: "Por qué" },
  { key: "semanas", label: "Semanas" },
]

export function TabSuplementos({ plan, updatePlan }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<PlanSupplement[]>(plan.supplements)

  function startEdit() {
    setDraft(plan.supplements.map((s) => ({ ...s })))
    setEditing(true)
  }
  function save() {
    updatePlan({ ...plan, supplements: draft.filter((s) => s.name.trim()) })
    setEditing(false)
  }
  function setField(idx: number, key: keyof PlanSupplement, value: string) {
    setDraft((prev) => prev.map((s, i) => (i === idx ? { ...s, [key]: value } : s)))
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <Pill className="size-5 text-primary" /> Suplementos
        </h1>
        <p className="text-sm text-muted-foreground">Tu protocolo de suplementos</p>
      </header>

      <div className="flex justify-end">
        {editing ? (
          <div className="flex items-center gap-1">
            <button onClick={() => setEditing(false)} className="rounded-md p-1 text-muted-foreground" aria-label="Cancelar">
              <X className="size-4" />
            </button>
            <button onClick={save} className="rounded-md bg-primary p-1 text-primary-foreground" aria-label="Guardar">
              <Check className="size-4" />
            </button>
          </div>
        ) : (
          <button onClick={startEdit} className="flex items-center gap-1 text-xs font-medium text-primary">
            <Pencil className="size-3.5" /> Editar
          </button>
        )}
      </div>

      <section className="flex flex-col gap-3">
        {(editing ? draft : plan.supplements).map((s, idx) =>
          editing ? (
            <div key={idx} className="rounded-xl border border-border bg-card p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Suplemento {idx + 1}</span>
                <button
                  onClick={() => setDraft((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Eliminar"
                  className="rounded p-1 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {FIELDS.map((f) => (
                  <input
                    key={f.key}
                    value={s[f.key]}
                    placeholder={f.label}
                    onChange={(e) => setField(idx, f.key, e.target.value)}
                    className="rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                ))}
              </div>
            </div>
          ) : (
            <article key={idx} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold">{s.name}</h2>
                {s.semanas && (
                  <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                    {s.semanas}
                  </span>
                )}
              </div>
              {s.marca && <p className="text-xs text-muted-foreground">{s.marca}</p>}
              <div className="mt-2 grid gap-1.5 text-sm">
                {s.dosis && <Row label="Dosis" value={s.dosis} />}
                {s.cuando && <Row label="Cuándo" value={s.cuando} />}
              </div>
              {s.porque && <p className="mt-2 rounded-lg bg-background p-2.5 text-xs text-muted-foreground">{s.porque}</p>}
            </article>
          ),
        )}
        {editing && (
          <button
            onClick={() => setDraft((prev) => [...prev, emptySupplement()])}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2 text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary"
          >
            <Plus className="size-4" /> Agregar suplemento
          </button>
        )}
      </section>

      {!editing && (
        <>
          <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-warning" />
            {SUPPLEMENTS_NOTE}
          </p>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Qué comprar</h2>
            <div className="flex flex-col gap-2">
              {SUPPLEMENTS_SHOPPING.map((item, i) => {
                const cfg =
                  item.status === "tengo"
                    ? { Icon: Check, cls: "text-success", tag: "Ya tenés" }
                    : item.status === "comprar"
                      ? { Icon: ShoppingBag, cls: "text-warning", tag: "Comprar" }
                      : { Icon: Home, cls: "text-muted-foreground", tag: "En casa" }
                return (
                  <div key={i} className="flex items-start gap-3 rounded-lg bg-background p-3">
                    <cfg.Icon className={cn("mt-0.5 size-4 shrink-0", cfg.cls)} />
                    <div className="min-w-0 flex-1">
                      <span className={cn("text-[10px] font-medium uppercase tracking-wide", cfg.cls)}>{cfg.tag}</span>
                      <p className="text-sm text-foreground">{item.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="w-16 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      <span className="flex-1 text-foreground">{value}</span>
    </div>
  )
}
