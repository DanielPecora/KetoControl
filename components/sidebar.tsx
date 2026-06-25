"use client"

import { useState } from "react"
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
  ChevronDown,
  Check,
  Trash2,
  UserPlus,
} from "lucide-react"
import type { Profile } from "@/lib/use-profiles"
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
    items: [{ key: "perfil", label: "Perfil y datos", icon: UserRound }],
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
  profiles,
  activeProfileId,
  onSwitchProfile,
  onAddProfile,
  onRemoveProfile,
}: {
  active: TabKey
  open: boolean
  onClose: () => void
  onChange: (tab: TabKey) => void
  profiles: Profile[]
  activeProfileId: string
  onSwitchProfile: (id: string) => void
  onAddProfile: (name: string) => void
  onRemoveProfile: (id: string) => void
}) {
  const [showProfiles, setShowProfiles] = useState(false)
  const [newName, setNewName] = useState("")
  const activeName = profiles.find((p) => p.id === activeProfileId)?.name ?? "Daniel"

  function handleAdd() {
    if (!newName.trim()) return
    onAddProfile(newName.trim())
    setNewName("")
    setShowProfiles(false)
  }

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
        {/* Header / selector de persona */}
        <div className="border-b border-border">
          <div className="flex items-center justify-between px-3 py-3">
            <button
              onClick={() => setShowProfiles((s) => !s)}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 text-left hover:bg-muted"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Leaf className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold leading-tight">{activeName}</p>
                <p className="text-xs text-muted-foreground leading-tight">Cambiar persona</p>
              </div>
              <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", showProfiles && "rotate-180")} />
            </button>
            <button onClick={onClose} aria-label="Cerrar menú" className="ml-1 rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
              <X className="size-5" />
            </button>
          </div>

          {/* Lista de personas */}
          {showProfiles && (
            <div className="border-t border-border bg-background/50 p-2">
              {profiles.map((p) => (
                <div key={p.id} className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onSwitchProfile(p.id)
                      setShowProfiles(false)
                    }}
                    className={cn(
                      "flex flex-1 items-center justify-between rounded-lg px-3 py-2 text-left text-sm",
                      p.id === activeProfileId ? "bg-primary/15 font-medium text-primary" : "hover:bg-muted",
                    )}
                  >
                    <span className="truncate">{p.name}</span>
                    {p.id === activeProfileId && <Check className="size-4 shrink-0" />}
                  </button>
                  {profiles.length > 1 && p.id !== activeProfileId && (
                    <button
                      onClick={() => onRemoveProfile(p.id)}
                      aria-label={`Eliminar ${p.name}`}
                      className="rounded-lg p-2 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              ))}
              <div className="mt-1 flex items-center gap-1 px-1">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  placeholder="Agregar persona…"
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  onClick={handleAdd}
                  aria-label="Agregar persona"
                  className="rounded-lg bg-primary p-2 text-primary-foreground disabled:opacity-50"
                  disabled={!newName.trim()}
                >
                  <UserPlus className="size-4" />
                </button>
              </div>
            </div>
          )}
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
      </aside>
    </div>
  )
}
