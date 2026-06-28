"use client"

import {
  CalendarDays,
  UtensilsCrossed,
  BicepsFlexed,
  ShoppingCart,
  Apple,
  Pill,
  Sprout,
  LayoutGrid,
  CalendarRange,
  UserRound,
  ChefHat,
  Menu,
  X,
  Leaf,
  Home,
  LogOut,
  Upload,
} from "lucide-react"
import { FONT_SIZES } from "@/lib/use-font-scale"
import { cn } from "@/lib/utils"

export type TabKey =
  | "hoy"
  | "plan"
  | "recetas"
  | "progreso"
  | "compras"
  | "alimentos"
  | "suplementos"
  | "dia1"
  | "calendario"
  | "semana"
  | "cargardieta"
  | "perfil"

type NavItem = { key: TabKey; label: string; icon: typeof CalendarDays }

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Mi día",
    items: [
      { key: "hoy", label: "Hoy", icon: CalendarDays },
      { key: "progreso", label: "Evolución física", icon: BicepsFlexed },
      { key: "compras", label: "Lista de compras", icon: ShoppingCart },
    ],
  },
  {
    title: "El plan",
    items: [
      { key: "plan", label: "Plan de comidas", icon: UtensilsCrossed },
      { key: "recetas", label: "Recetas", icon: ChefHat },
      { key: "alimentos", label: "Alimentos keto", icon: Apple },
      { key: "suplementos", label: "Suplementos", icon: Pill },
      { key: "dia1", label: "Día 1 — Desintoxicación", icon: Sprout },
    ],
  },
  {
    title: "Seguimiento",
    items: [
      { key: "calendario", label: "Calendario 12 semanas", icon: LayoutGrid },
      { key: "semana", label: "Resumen semanal", icon: CalendarRange },
    ],
  },
  {
    title: "Cuenta",
    items: [
      { key: "cargardieta", label: "Cargar mi dieta", icon: Upload },
      { key: "perfil", label: "Perfil y datos", icon: UserRound },
    ],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

export function navTitle(tab: TabKey): string {
  return ALL_ITEMS.find((i) => i.key === tab)?.label ?? "Plan Keto"
}

export function TopBar({ title, onMenu, onHome }: { title: string; onMenu: () => void; onHome: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/95 px-3 py-3 backdrop-blur">
      <button
        onClick={onMenu}
        aria-label="Abrir menú"
        className="rounded-lg p-1.5 text-foreground hover:bg-muted active:scale-95"
      >
        <Menu className="size-6" />
      </button>
      <h1 className="flex-1 truncate text-base font-bold">{title}</h1>
      <button
        onClick={onHome}
        aria-label="Ir a Hoy"
        className="rounded-lg p-1.5 text-foreground hover:bg-muted active:scale-95"
      >
        <Home className="size-6" />
      </button>
    </header>
  )
}

export function Sidebar({
  active,
  open,
  onClose,
  onChange,
  userName,
  onSignOut,
  fontSize,
  setFont,
}: {
  active: TabKey
  open: boolean
  onClose: () => void
  onChange: (tab: TabKey) => void
  userName: string
  onSignOut: () => void
  fontSize: number
  setFont: (px: number) => void
}) {
  return (
    <div className={cn("fixed inset-0 z-50", open ? "pointer-events-auto" : "pointer-events-none")}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={cn("absolute inset-0 bg-black/60 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")}
      />

      {/* Panel */}
      <aside
        className={cn(
          "absolute left-0 top-0 flex h-full w-72 max-w-[82%] flex-col border-r border-border bg-card shadow-xl transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Header: usuario actual */}
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">{userName}</p>
              <p className="text-xs text-muted-foreground leading-tight">Plan Keto</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Cerrar menú" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="mb-4">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {group.title}
              </p>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = active === item.key
                  return (
                    <button
                      key={item.key}
                      onClick={() => onChange(item.key)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
                        isActive ? "bg-primary/15 text-primary" : "text-foreground hover:bg-muted",
                      )}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Icon className="size-5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Tamaño de letra */}
        <div className="border-t border-border px-3 py-2.5">
          <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Tamaño de letra</p>
          <div className="flex gap-1.5">
            {FONT_SIZES.map((px, i) => (
              <button
                key={px}
                onClick={() => setFont(px)}
                aria-label={`Tamaño ${px}`}
                className={cn(
                  "flex flex-1 items-center justify-center rounded-md border py-1.5 font-bold leading-none transition-colors",
                  fontSize === px ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
                )}
              >
                <span style={{ fontSize: `${12 + i * 2}px` }}>A</span>
              </button>
            ))}
          </div>
        </div>

        {/* Cerrar sesión */}
        <div className="border-t border-border p-3">
          <button
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:bg-muted hover:text-destructive"
          >
            <LogOut className="size-5 shrink-0" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </div>
  )
}
