"use client"

import { useEffect, useState } from "react"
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
import { TabAnalisis } from "@/components/tab-analisis"
import { TabPerfil } from "@/components/tab-perfil"
import { TabCargarDieta } from "@/components/tab-cargar-dieta"
import { TabAjustes } from "@/components/tab-ajustes"
import { AddFoodFab } from "@/components/add-food-fab"
import { LoginScreen } from "@/components/login-screen"
import { Button } from "@/components/ui/button"
import { useToday } from "@/lib/use-days"
import { usePlan } from "@/lib/use-plan"
import { useFontScale } from "@/lib/use-font-scale"
import { useAuth } from "@/lib/use-auth"
import { type DayRecord, toISODate, addDays, formatLargo } from "@/lib/keto-data"

export default function Page() {
  const { user, ready: authReady, displayName, signOut } = useAuth()
  const userId = user?.id ?? null
  const today = toISODate(new Date())

  const [selectedDate, setSelectedDate] = useState(today)
  const { record, ready, updateDay } = useToday(userId, selectedDate)
  const { plan, ready: planReady, updatePlan } = usePlan(userId)
  const { size: fontSize, setFont } = useFontScale()
  const [tab, setTab] = useState<TabKey>("hoy")
  const [menuOpen, setMenuOpen] = useState(false)

  const isToday = selectedDate === today
  const isPast = selectedDate < today

  // confirmación para editar días anteriores
  const [pastEditOK, setPastEditOK] = useState(false)
  const [pendingUpdate, setPendingUpdate] = useState<((rec: DayRecord) => DayRecord) | null>(null)

  // al cambiar de día se pide confirmación de nuevo
  useEffect(() => {
    setPastEditOK(false)
  }, [selectedDate])

  // toda mutación pasa por acá: si es un día anterior no confirmado, pide confirmación
  function guardedUpdate(date: string, updater: (rec: DayRecord) => DayRecord) {
    if (!isPast || pastEditOK) {
      updateDay(date, updater)
    } else {
      setPendingUpdate(() => updater)
    }
  }

  function confirmPastEdit() {
    if (pendingUpdate) updateDay(selectedDate, pendingUpdate)
    setPastEditOK(true)
    setPendingUpdate(null)
  }

  function pickDay(d: string) {
    setSelectedDate(d)
    setTab("hoy")
  }

  if (!authReady) {
    return (
      <main className="mx-auto flex min-h-svh max-w-[430px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </main>
    )
  }

  if (!user) {
    return <LoginScreen />
  }

  if (!ready || !planReady) {
    return (
      <main className="mx-auto flex min-h-svh max-w-[430px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando tu día…</p>
      </main>
    )
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-[430px] flex-col bg-background">
      <TopBar title={navTitle(tab)} onMenu={() => setMenuOpen(true)} onHome={() => { setSelectedDate(today); setTab("hoy") }} />

      <main className="flex-1 pb-24">
        {tab === "hoy" && (
          <TabHoy
            date={selectedDate}
            today={today}
            userId={userId!}
            record={record}
            updateDay={guardedUpdate}
            targets={plan.targets}
            weightKg={Number(String(plan.profile.peso).replace(",", ".")) || 80}
            isToday={isToday}
            onPrevDay={() => setSelectedDate(addDays(selectedDate, -1))}
            onNextDay={() => !isToday && setSelectedDate(addDays(selectedDate, 1))}
            onToday={() => setSelectedDate(today)}
          />
        )}
        {tab === "plan" && <TabMenu today={today} plan={plan} updatePlan={updatePlan} />}
        {tab === "recetas" && <TabRecetas userId={userId!} today={selectedDate} updateDay={guardedUpdate} />}
        {tab === "progreso" && <TabProgreso today={today} profileId={userId!} />}
        {tab === "compras" && <TabCompras userId={userId!} />}
        {tab === "alimentos" && <TabAlimentos today={selectedDate} updateDay={guardedUpdate} />}
        {tab === "suplementos" && <TabSuplementos plan={plan} updatePlan={updatePlan} />}
        {tab === "dia1" && <TabDia1 userId={userId!} />}
        {tab === "calendario" && <TabPlan userId={userId!} today={today} onPickDay={pickDay} />}
        {tab === "semana" && <TabSemana userId={userId!} today={today} onPickDay={pickDay} />}
        {tab === "analisis" && <TabAnalisis userId={userId!} today={today} plan={plan} />}
        {tab === "cargardieta" && <TabCargarDieta plan={plan} updatePlan={updatePlan} />}
        {tab === "perfil" && <TabPerfil userId={userId!} today={today} plan={plan} updatePlan={updatePlan} />}
        {tab === "ajustes" && <TabAjustes fontSize={fontSize} setFont={setFont} />}
      </main>

      <AddFoodFab date={selectedDate} userId={userId!} updateDay={guardedUpdate} onAdded={() => setTab("hoy")} />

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

      {/* Confirmación al editar un día anterior */}
      {pendingUpdate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/60" onClick={() => setPendingUpdate(null)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-xl">
            <h2 className="text-base font-bold">Editar un día anterior</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Estás por modificar el <span className="font-medium capitalize text-foreground">{formatLargo(selectedDate)}</span>, que no es hoy. ¿Confirmás el cambio?
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setPendingUpdate(null)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={confirmPastEdit}>
                Sí, editar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
