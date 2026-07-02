"use client"

import { Settings, Type } from "lucide-react"
import { FONT_SIZES } from "@/lib/use-font-scale"
import { cn } from "@/lib/utils"

type Props = {
  fontSize: number
  setFont: (px: number) => void
}

export function TabAjustes({ fontSize, setFont }: Props) {
  return (
    <div className="flex flex-col gap-4 p-4">
      <header className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/25 to-card p-4">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Settings className="size-7" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">Ajustes</h1>
          <p className="text-sm text-muted-foreground">Preferencias de la app</p>
        </div>
      </header>

      {/* Tamaño de letra */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Type className="size-4" /> Tamaño de letra
        </h2>
        <div className="flex gap-2">
          {FONT_SIZES.map((px, i) => (
            <button
              key={px}
              onClick={() => setFont(px)}
              aria-label={`Tamaño ${px}`}
              className={cn(
                "flex flex-1 items-center justify-center rounded-lg border py-3 font-bold leading-none transition-colors",
                fontSize === px ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
              )}
            >
              <span style={{ fontSize: `${14 + i * 3}px` }}>A</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Afecta el tamaño de todos los textos de la app.
        </p>
      </section>
    </div>
  )
}
