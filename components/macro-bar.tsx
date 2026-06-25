import { statusColor } from "@/lib/keto-data"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  value: number
  target: number
  unit: string
  invert?: boolean
}

const COLOR: Record<string, string> = {
  verde: "bg-success",
  amarillo: "bg-warning",
  rojo: "bg-destructive",
}

export function MacroBar({ label, value, target, unit, invert = false }: Props) {
  const pct = Math.min(100, target === 0 ? 0 : (value / target) * 100)
  const estado = statusColor(value, target, invert)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-foreground">{label}</span>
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
    </div>
  )
}
