"use client"

import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

// Formatea 1 -> "1", 1.5 -> "1,5", 0.5 -> "0,5"
export function formatPortion(n: number): string {
  return (Math.round(n * 100) / 100).toString().replace(".", ",")
}

type Props = {
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  max?: number
  suffix?: string
  size?: "sm" | "md"
}

// Selector táctil − N + : elegir cantidad sin teclado.
export function PortionStepper({ value, onChange, step = 0.5, min = 0.5, max = 999, suffix, size = "md" }: Props) {
  const round = (n: number) => Math.round(n * 100) / 100
  const dec = () => onChange(Math.max(min, round(value - step)))
  const inc = () => onChange(Math.min(max, round(value + step)))

  const btn = size === "sm" ? "size-9" : "size-12"
  const icon = size === "sm" ? "size-4" : "size-5"
  const numText = size === "sm" ? "text-lg" : "text-2xl"

  const btnClass = cn(
    "flex shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:border-primary/50 active:scale-95 disabled:opacity-30",
    btn,
  )

  return (
    <div className="flex items-center justify-center gap-3">
      <button type="button" onClick={dec} disabled={value <= min} aria-label="Menos" className={btnClass}>
        <Minus className={icon} />
      </button>
      <div className="min-w-14 text-center leading-none">
        <span className={cn("font-bold tabular-nums", numText)}>{formatPortion(value)}</span>
        {suffix && <span className="ml-1 text-xs font-medium text-muted-foreground">{suffix}</span>}
      </div>
      <button type="button" onClick={inc} disabled={value >= max} aria-label="Más" className={btnClass}>
        <Plus className={icon} />
      </button>
    </div>
  )
}
