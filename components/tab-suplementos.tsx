"use client"

import { Pill, Info, Check, ShoppingBag, Home } from "lucide-react"
import { SUPPLEMENTS_PROTOCOL, SUPPLEMENTS_NOTE, SUPPLEMENTS_SHOPPING } from "@/lib/plan-data"
import { cn } from "@/lib/utils"

export function TabSuplementos() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <h1 className="flex items-center gap-2 text-lg font-bold">
          <Pill className="size-5 text-primary" /> Suplementos
        </h1>
        <p className="text-sm text-muted-foreground">Protocolo · nutricionista Macarena</p>
      </header>

      <section className="flex flex-col gap-3">
        {SUPPLEMENTS_PROTOCOL.map((s) => (
          <article key={s.name} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold">{s.name}</h2>
              <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                {s.semanas}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{s.marca}</p>
            <div className="mt-2 grid gap-1.5 text-sm">
              <Row label="Dosis" value={s.dosis} />
              <Row label="Cuándo" value={s.cuando} />
            </div>
            <p className="mt-2 rounded-lg bg-background p-2.5 text-xs text-muted-foreground">{s.porque}</p>
          </article>
        ))}
      </section>

      <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-warning" />
        {SUPPLEMENTS_NOTE}
      </p>

      {/* Qué comprar */}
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
