"use client"

import { CalendarDays, CalendarRange, LayoutGrid, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"

export type TabKey = "hoy" | "semana" | "plan" | "perfil"

const TABS: { key: TabKey; label: string; icon: typeof CalendarDays }[] = [
  { key: "hoy", label: "Hoy", icon: CalendarDays },
  { key: "semana", label: "Semana", icon: CalendarRange },
  { key: "plan", label: "Plan 12", icon: LayoutGrid },
  { key: "perfil", label: "Perfil", icon: UserRound },
]

export function BottomNav({ active, onChange }: { active: TabKey; onChange: (t: TabKey) => void }) {
  return (
    <nav className="sticky bottom-0 z-40 mx-auto flex max-w-[430px] items-stretch border-t border-border bg-card/95 backdrop-blur">
      {TABS.map((t) => {
        const Icon = t.icon
        const isActive = active === t.key
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className={cn("size-5", isActive && "scale-110")} />
            {t.label}
          </button>
        )
      })}
    </nav>
  )
}
