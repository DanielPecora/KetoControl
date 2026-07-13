"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Info } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  children: ReactNode
  label?: string // texto para lectores de pantalla
  align?: "start" | "center" | "end" // hacia dónde se abre el globo
  className?: string
}

// Tooltip táctil: un (i) que se toca para explicar algo. Pensado para mobile
// (tap para abrir/cerrar) y también funciona con click en desktop.
export function InfoTip({ children, label = "Más información", align = "center", className }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    function onDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const bubblePos =
    align === "start"
      ? "left-0"
      : align === "end"
        ? "right-0"
        : "left-1/2 -translate-x-1/2"

  return (
    <span ref={ref} className={cn("relative inline-flex align-middle", className)}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
          setOpen((o) => !o)
        }}
        className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground/70 transition-colors hover:text-primary active:scale-90"
      >
        <Info className="size-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className={cn(
            "absolute top-6 z-50 w-56 rounded-lg border border-border bg-popover px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-popover-foreground shadow-lg",
            bubblePos,
          )}
        >
          {children}
        </span>
      )}
    </span>
  )
}
