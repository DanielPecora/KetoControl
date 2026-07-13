import { type ReactNode } from "react"
import { statusColor } from "@/lib/keto-data"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  value: number
  target: number
  unit: string
  invert?: boolean
  note?: string
  noteTone?: "muted" | "success" | "warning"
  info?: ReactNode // tooltip opcional junto al label
}

const COLOR: Record<string, string> = {
  verde: "bg-success",
  amarillo: "bg-warning",
  rojo: "bg-destructive",
}

const NOTE_COLOR: Record<string, string> = {
  muted: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
}

export function MacroBar({ label, value, target, unit, invert = false, note, noteTone = "muted", info }: Props) {
  const pct = Math.min(100, target === 0 ? 0 : (value / target) * 100)
  const estado = statusColor(value, target, invert)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="flex items-center gap-1 font-medium text-foreground">
          {label}
          {info}
        </span>
        <span className="tabular-nums text-muted-foreground">
          <span className="font-semibold text-foreground">{Math.round(value)}</span>
          {" / "}
          {target}
          {unit}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-500", COLOR[estado])}
          style={{ width: `${pct}%` }}
        />
      </div>
      {note && <span className={cn("text-xs font-medium tabular-nums", NOTE_COLOR[noteTone])}>{note}</span>}
    </div>
  )
}
