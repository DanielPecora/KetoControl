// Modelo de datos, constantes y utilidades para la app de dieta keto de Daniel

export const PLAN_START = "2026-06-24" // miércoles
export const PLAN_WEEKS = 12
export const PLAN_DAYS = PLAN_WEEKS * 7

export const TARGETS = {
  kcal: 2300,
  protein: 170,
  fat: 170,
  carbs: 25,
}

export const WATER_GOAL_ML = 3000 // objetivo 2-3L, usamos 3L como tope
export const WATER_MIN_ML = 2000
export const WATER_BOTTLE_ML = 500 // botella estándar
export const WATER_BOTTLES = WATER_GOAL_ML / WATER_BOTTLE_ML // 6 botellas = 3000 ml
export const STEPS_GOAL = 10000

export const PROFILE = {
  nombre: "Daniel",
  edad: 30,
  peso: 122,
  altura: 1.83,
}

export type FoodItem = {
  id: string
  name: string
  qty: number // gramos o unidades
  kcal: number
  protein: number
  fat: number
  carbs: number // carbs netos
  consumed?: number // fracción realmente consumida (1 = todo, 0.5 = la mitad). Default 1.
}

export type Meal = {
  id: string
  photo: string | null // dataURL
  window: string // desayuno / almuerzo / merienda / cena
  items: FoodItem[]
}

export type Supplements = {
  magnesio: boolean
  omega3Almuerzo: boolean
  omega3Cena: boolean
}

// ---------- entrenamiento (registro diario) ----------

export type WorkoutType = "pesas" | "correr" | "cardio"
export type WorkoutIntensity = "suave" | "moderado" | "intenso"

export type Workout = {
  id: string
  type: WorkoutType
  minutes: number
  intensity: WorkoutIntensity
  kcal: number // estimación informativa: NO se suma al presupuesto de calorías
  note?: string
}

export const WORKOUT_TYPES: {
  key: WorkoutType
  label: string
  hint: string
}[] = [
  { key: "pesas", label: "Pesas", hint: "Fuerza / musculación (sala de pesas)" },
  { key: "correr", label: "Correr", hint: "Salir a correr o trotar" },
  { key: "cardio", label: "Cardio", hint: "Bici, elíptico, natación u otro aeróbico" },
]

export const WORKOUT_INTENSITIES: {
  key: WorkoutIntensity
  label: string
  hint: string
}[] = [
  { key: "suave", label: "Suave", hint: "Podés hablar tranquilo mientras entrenás" },
  { key: "moderado", label: "Moderado", hint: "Te cuesta un poco hablar, respirás fuerte" },
  { key: "intenso", label: "Intenso", hint: "Al límite: casi no podés hablar" },
]

// METs por tipo e intensidad (Compendium of Physical Activities, aprox.)
const MET_TABLE: Record<WorkoutType, Record<WorkoutIntensity, number>> = {
  pesas: { suave: 3.5, moderado: 5, intenso: 6 },
  correr: { suave: 7, moderado: 9, intenso: 11 },
  cardio: { suave: 5, moderado: 7, intenso: 9 },
}

// calorías quemadas ≈ MET × peso(kg) × horas. Es una estimación, no una medición.
export function estimateWorkoutKcal(
  type: WorkoutType,
  intensity: WorkoutIntensity,
  minutes: number,
  weightKg: number,
): number {
  const met = MET_TABLE[type][intensity]
  return Math.max(0, Math.round(met * weightKg * (minutes / 60)))
}

// ---------- conversión ejercicio → pasos ----------
// Pasos equivalentes por repetición. El ratio es ~independiente del peso porque
// las kcal por rep y por paso escalan igual con el peso corporal.
export type StepExerciseKey = "soga" | "burpee" | "jumpingjack"

export const STEP_EXERCISES: {
  key: StepExerciseKey
  label: string
  stepsPerRep: number
  repLabel: string // unidad: "saltos", "reps"…
  hint: string
}[] = [
  { key: "soga", label: "Soga", stepsPerRep: 4, repLabel: "saltos", hint: "~100 saltos por minuto" },
  { key: "burpee", label: "Burpees", stepsPerRep: 20, repLabel: "reps", hint: "~15 por minuto" },
  { key: "jumpingjack", label: "Jumping jacks", stepsPerRep: 6, repLabel: "reps", hint: "~50 por minuto" },
]

export type DayRecord = {
  date: string // YYYY-MM-DD
  meals: Meal[]
  water: number // ml
  steps: number
  supplements: Supplements
  notes: string
  workouts?: Workout[] // opcional: días previos guardados no lo tienen
  weight?: number // kg, pesaje diario opcional (para tendencia y promedio de 7 días)
}

export const EATING_WINDOWS = [
  { key: "desayuno", label: "Desayuno", time: "9–10h" },
  { key: "almuerzo", label: "Almuerzo", time: "13–14h" },
  { key: "merienda", label: "Merienda", time: "17h" },
  { key: "cena", label: "Cena", time: "22–23h" },
] as const

// ventana de comida sugerida según la hora del día
export function windowForHour(h: number): string {
  if (h < 11) return "desayuno"
  if (h < 16) return "almuerzo"
  if (h < 19) return "merienda"
  return "cena"
}

// ---------- evolución física (semana a semana) ----------

// medidas corporales que se pueden registrar (cm)
export const MEASURE_FIELDS = [
  { key: "cintura", label: "Cintura" },
  { key: "pecho", label: "Pecho" },
  { key: "cadera", label: "Cadera" },
  { key: "brazo", label: "Brazo" },
  { key: "muslo", label: "Muslo" },
  { key: "cuello", label: "Cuello" },
] as const

export type MeasureKey = (typeof MEASURE_FIELDS)[number]["key"]

export type ProgressEntry = {
  id: string
  date: string // YYYY-MM-DD del registro
  week: number // semana del plan
  weight: number // kg (0 = sin dato)
  photo: string | null // dataURL
  measures: Partial<Record<MeasureKey, number>>
  energy?: number // energía 1-10
  exercise?: string // ejercicio de la semana
  notes?: string // cómo te sentiste
}

// ---------- utilidades de fecha ----------

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function daysBetween(a: string, b: string): number {
  const ms = parseISO(b).getTime() - parseISO(a).getTime()
  return Math.round(ms / 86400000)
}

// suma (o resta) días a una fecha ISO
export function addDays(date: string, n: number): string {
  const d = parseISO(date)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

// índice del día dentro del plan (0-based). Negativo = antes del plan.
export function planDayIndex(date: string): number {
  return daysBetween(PLAN_START, date)
}

export function planWeek(date: string): number {
  const idx = planDayIndex(date)
  return Math.floor(idx / 7) + 1
}

export function planDayNumber(date: string): number {
  return planDayIndex(date) + 1
}

// fecha ISO para una celda del plan (semana 1-12, día 0-6)
export function planCellDate(week: number, dayCol: number): string {
  const d = parseISO(PLAN_START)
  d.setDate(d.getDate() + (week - 1) * 7 + dayCol)
  return toISODate(d)
}

const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
const DIAS_LARGOS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
]

export function formatLargo(date: string): string {
  const d = parseISO(date)
  return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`
}

export function formatCorto(date: string): string {
  const d = parseISO(date)
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`
}

// lunes de la semana calendario que contiene `date`
export function mondayOf(date: string): string {
  const d = parseISO(date)
  const dow = (d.getDay() + 6) % 7 // 0 = lunes
  d.setDate(d.getDate() - dow)
  return toISODate(d)
}

export function weekDates(monday: string): string[] {
  const out: string[] = []
  const d = parseISO(monday)
  for (let i = 0; i < 7; i++) {
    out.push(toISODate(d))
    d.setDate(d.getDate() + 1)
  }
  return out
}

export const DIAS_SEMANA = DIAS_CORTOS

// ---------- cálculos de macros ----------

export type MacroTotals = { kcal: number; protein: number; fat: number; carbs: number }

export function emptyTotals(): MacroTotals {
  return { kcal: 0, protein: 0, fat: 0, carbs: 0 }
}

export function mealTotals(meal: Meal): MacroTotals {
  return meal.items.reduce((acc, it) => {
    const f = it.consumed ?? 1 // fracción realmente consumida
    acc.kcal += it.kcal * f
    acc.protein += it.protein * f
    acc.fat += it.fat * f
    acc.carbs += it.carbs * f
    return acc
  }, emptyTotals())
}

export function dayTotals(rec: DayRecord | undefined): MacroTotals {
  if (!rec) return emptyTotals()
  return rec.meals.reduce((acc, m) => {
    const t = mealTotals(m)
    acc.kcal += t.kcal
    acc.protein += t.protein
    acc.fat += t.fat
    acc.carbs += t.carbs
    return acc
  }, emptyTotals())
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10
}

// calorías quemadas estimadas en el día (suma de entrenamientos)
export function dayWorkoutKcal(rec: DayRecord | undefined): number {
  if (!rec?.workouts) return 0
  return rec.workouts.reduce((s, w) => s + (w.kcal || 0), 0)
}

// minutos totales de entrenamiento del día
export function dayWorkoutMinutes(rec: DayRecord | undefined): number {
  if (!rec?.workouts) return 0
  return rec.workouts.reduce((s, w) => s + (w.minutes || 0), 0)
}

// resumen de entrenamiento por semana del plan, derivado de los días registrados
export type WeekWorkoutSummary = {
  week: number
  sessions: number
  minutes: number
  kcal: number
  byType: Record<WorkoutType, number> // sesiones por tipo
}

export function weeklyWorkoutSummaries(store: Store): WeekWorkoutSummary[] {
  const map = new Map<number, WeekWorkoutSummary>()
  for (const date of Object.keys(store)) {
    const workouts = store[date]?.workouts
    if (!workouts?.length) continue
    const w = planWeek(date)
    if (w < 1) continue
    let s = map.get(w)
    if (!s) {
      s = { week: w, sessions: 0, minutes: 0, kcal: 0, byType: { pesas: 0, correr: 0, cardio: 0 } }
      map.set(w, s)
    }
    for (const wk of workouts) {
      s.sessions += 1
      s.minutes += wk.minutes || 0
      s.kcal += wk.kcal || 0
      s.byType[wk.type] += 1
    }
  }
  return [...map.values()].sort((a, b) => a.week - b.week)
}

// estado de color según desvío del objetivo (verde/amarillo/rojo)
export function statusColor(value: number, target: number, invert = false): "verde" | "amarillo" | "rojo" {
  const ratio = target === 0 ? 0 : value / target
  if (invert) {
    // carbs: bajo es bueno
    if (value <= target) return "verde"
    if (value <= target * 1.4) return "amarillo"
    return "rojo"
  }
  // calorías/proteína/grasa: cerca del objetivo es bueno
  if (ratio >= 0.85 && ratio <= 1.1) return "verde"
  if (ratio >= 0.7 && ratio <= 1.25) return "amarillo"
  return "rojo"
}

// ---------- suplementos según semana ----------

export function magnesioDosis(week: number): string {
  return week <= 4 ? "2 comprimidos con cena" : "1 comprimido con cena"
}

// ---------- persistencia ----------

export type Store = Record<string, DayRecord>

// clave de almacenamiento por persona (perfil "daniel" mantiene la clave histórica)
export function storeKeyFor(profileId: string): string {
  return `keto-${profileId}-v1`
}

export function loadStore(profileId: string): Store {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(storeKeyFor(profileId))
    if (!raw) return profileId === "daniel" ? seedStore() : {}
    return JSON.parse(raw) as Store
  } catch {
    return {}
  }
}

export function saveStore(profileId: string, store: Store): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(storeKeyFor(profileId), JSON.stringify(store))
  } catch {
    // ignore
  }
}

export function emptyDay(date: string): DayRecord {
  return {
    date,
    meals: [],
    water: 0,
    steps: 0,
    supplements: { magnesio: false, omega3Almuerzo: false, omega3Cena: false },
    notes: "",
    workouts: [],
  }
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ---------- persistencia de evolución física ----------

export function progressKeyFor(profileId: string): string {
  return `keto-${profileId}-progress-v1`
}

export function loadProgress(profileId: string): ProgressEntry[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(progressKeyFor(profileId))
    if (!raw) return []
    const arr = JSON.parse(raw) as ProgressEntry[]
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export function saveProgress(profileId: string, entries: ProgressEntry[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(progressKeyFor(profileId), JSON.stringify(entries))
  } catch {
    // ignore (cuota de almacenamiento)
  }
}

// datos precargados del Día 1
function seedStore(): Store {
  const day1: DayRecord = {
    date: "2026-06-24",
    water: 2000,
    steps: 2500,
    supplements: { magnesio: true, omega3Almuerzo: true, omega3Cena: true },
    notes: "Día 1 con ayuno 18hs, keto flu leve, presión baja normalizada con caldo.",
    meals: [
      {
        id: uid(),
        photo: null,
        window: "almuerzo",
        items: [
          { id: uid(), name: "Chorizo colorado", qty: 60, kcal: 200, protein: 11, fat: 17, carbs: 1 },
          { id: uid(), name: "Costilla/asado", qty: 127, kcal: 330, protein: 30, fat: 23, carbs: 0 },
          { id: uid(), name: "Acelga cocida", qty: 225, kcal: 45, protein: 4, fat: 0.5, carbs: 2 },
          { id: uid(), name: "Manteca", qty: 20, kcal: 145, protein: 0.1, fat: 16, carbs: 0 },
        ],
      },
      {
        id: uid(),
        photo: null,
        window: "cena",
        items: [
          { id: uid(), name: "Huevos", qty: 4, kcal: 280, protein: 24, fat: 20, carbs: 1 },
          { id: uid(), name: "Cebollita de verdeo", qty: 30, kcal: 10, protein: 0.5, fat: 0, carbs: 1.5 },
          { id: uid(), name: "Caldo Knorr", qty: 1, kcal: 20, protein: 0.4, fat: 1, carbs: 0 },
        ],
      },
    ],
  }
  const store: Store = { "2026-06-24": day1 }
  saveStore("daniel", store)
  return store
}
