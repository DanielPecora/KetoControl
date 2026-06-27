"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"
import { AddFood } from "@/components/add-food"
import type { DayRecord } from "@/lib/keto-data"

type Props = {
  date: string
  userId: string
  updateDay: (date: string, updater: (rec: DayRecord) => DayRecord) => void
  onAdded?: () => void // p.ej. cambiar a la solapa "Hoy" tras agregar
}

export function AddFoodFab({ date, userId, updateDay, onAdded }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Botón flotante (alineado a la columna de la app) */}
      {!open && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[430px] justify-end p-4">
          <button
            onClick={() => setOpen(true)}
            aria-label="Agregar comida"
            className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-90"
          >
            <Plus className="size-7" />
          </button>
        </div>
      )}

      {/* Hoja inferior */}
      {open && (
        <div className="fixed inset-0 z-50">
          <div
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60 animate-in fade-in duration-200"
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[88vh] max-w-[430px] flex-col overflow-y-auto rounded-t-2xl border-t border-border bg-background p-4 pb-6 animate-in slide-in-from-bottom duration-200">
            <div className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-muted" />
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Agregar comida</h2>
              <button
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>
            <AddFood
              date={date}
              userId={userId}
              updateDay={updateDay}
              onDone={() => {
                setOpen(false)
                onAdded?.()
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}
