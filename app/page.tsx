"use client"

import { useState } from "react"
import { Sidebar, TopBar, navTitle, type TabKey } from "@/components/sidebar"
import { TabHoy } from "@/components/tab-hoy"
import { TabMenu } from "@/components/tab-menu"
import { TabRecetas } from "@/components/tab-recetas"
import { TabProgreso } from "@/components/tab-progreso"
import { TabCompras } from "@/components/tab-compras"
import { TabAlimentos } from "@/components/tab-alimentos"
import { TabSuplementos } from "@/components/tab-suplementos"
import { TabDia1 } from "@/components/tab-dia1"
import { TabPlan } from "@/components/tab-plan"
import { TabSemana } from "@/components/tab-semana"
import { TabPerfil } from "@/components/tab-perfil"
import { AddFoodFab } from "@/components/add-food-fab"
import { LoginScreen } from "@/components/login-screen"
import { useKetoStore } from "@/lib/use-keto-store"
import { useAuth } from "@/lib/use-auth"
import { toISODate } from "@/lib/keto-data"

export default function Page() {
  const { user, ready: authReady, displayName, signOut } = useAuth()
  const userId = user?.id ?? null
  const { store, ready, getDay, updateDay, persist } = useKetoStore(userId)
  const [tab, setTab] = useState<TabKey>("hoy")
  const [menuOpen, setMenuOpen] = useState(false)
  const today = toISODate(new Date())

  // cargando sesión
  if (!authReady) {
    return (
      <main className="mx-auto flex min-h-svh max-w-[430px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </main>
    )
  }

  // sin sesión -> login
  if (!user) {
    return <LoginScreen />
  }

  // sesión ok pero datos cargando
  if (!ready) {
    return (
      <main className="mx-auto flex min-h-svh max-w-[430px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando tus datos…</p>
      </main>
    )
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-[430px] flex-col bg-background">
      <TopBar title={navTitle(tab)} onMenu={() => setMenuOpen(true)} onHome={() => setTab("hoy")} />

      <main className="flex-1 pb-24">
        {tab === "hoy" && <TabHoy date={today} record={getDay(today)} updateDay={updateDay} />}
        {tab === "plan" && <TabMenu today={today} />}
        {tab === "recetas" && <TabRecetas today={today} updateDay={updateDay} />}
        {tab === "progreso" && <TabProgreso today={today} profileId={userId!} />}
        {tab === "compras" && <TabCompras />}
        {tab === "alimentos" && <TabAlimentos />}
        {tab === "suplementos" && <TabSuplementos />}
        {tab === "dia1" && <TabDia1 />}
        {tab === "calendario" && <TabPlan store={store} today={today} />}
        {tab === "semana" && <TabSemana store={store} today={today} />}
        {tab === "perfil" && <TabPerfil store={store} today={today} onImport={persist} />}
      </main>

      <AddFoodFab date={today} updateDay={updateDay} onAdded={() => setTab("hoy")} />

      <Sidebar
        active={tab}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onChange={(t) => {
          setTab(t)
          setMenuOpen(false)
        }}
        userName={displayName}
        onSignOut={signOut}
      />
    </div>
  )
}
