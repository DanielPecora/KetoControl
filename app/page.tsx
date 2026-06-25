"use client"

import { useState } from "react"
import { BottomNav, type TabKey } from "@/components/bottom-nav"
import { TabHoy } from "@/components/tab-hoy"
import { TabSemana } from "@/components/tab-semana"
import { TabPlan } from "@/components/tab-plan"
import { TabPerfil } from "@/components/tab-perfil"
import { useKetoStore } from "@/lib/use-keto-store"
import { toISODate } from "@/lib/keto-data"

export default function Page() {
  const { store, ready, getDay, updateDay, persist } = useKetoStore()
  const [tab, setTab] = useState<TabKey>("hoy")
  const today = toISODate(new Date(2026, 5, 24)) // 24/06/2026 — inicio del plan

  if (!ready) {
    return (
      <main className="mx-auto flex min-h-svh max-w-[430px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </main>
    )
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-[430px] flex-col bg-background">
      <main className="flex-1 pb-2">
        {tab === "hoy" && <TabHoy date={today} record={getDay(today)} updateDay={updateDay} />}
        {tab === "semana" && <TabSemana store={store} today={today} />}
        {tab === "plan" && <TabPlan store={store} today={today} />}
        {tab === "perfil" && <TabPerfil store={store} today={today} onImport={persist} />}
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
