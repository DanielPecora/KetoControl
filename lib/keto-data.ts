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

export type DayRecord = {
  date: string // YYYY-MM-DD
  meals: Meal[]
  water: number // ml
  steps: number
  supplements: Supplements
  notes: string
}

export const EATING_WINDOWS = [
  { key: "desayuno", label: "Desayuno", time: "9–10h" },
  { key: "almuerzo", label: "Almuerzo", time: "13–14h" },
  { key: "merienda", label: "Merienda", time: "17h" },
  { key: "cena", label: "Cena", time: "22–23h" },
] as const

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
    acc.kcal += it.kcal
    acc.protein += it.protein
    acc.fat += it.fat
    acc.carbs += it.carbs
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

const STORAGE_KEY = "keto-daniel-v1"

export type Store = Record<string, DayRecord>

export function loadStore(): Store {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedStore()
    return JSON.parse(raw) as Store
  } catch {
    return {}
  }
}

export function saveStore(store: Store): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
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
  }
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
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
  saveStore(store)
  return store
}
