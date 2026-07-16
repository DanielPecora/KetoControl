// Puntaje de consistencia diario: combina todos los parámetros del plan en un
// solo número 0-100, con la cetosis (carbs) como pilar (40% del peso).
import { type DayRecord, dayTotals } from "./keto-data"

// Estructuralmente compatible con PlanTargets (evita import circular).
export type ConsistencyTargets = {
  kcal: number
  protein: number
  carbs: number
  water: number
  steps: number
}

export type ConsistencyPart = {
  key: string
  label: string
  weight: number // 0-1: cuánto pesa en el total
  score: number // 0-1: cumplimiento del día
  points: number // puntos aportados al total (0..maxPoints), ya redondeados
  maxPoints: number // puntos máximos del parámetro (= weight * 100)
}

// Pesos fijos. La cetosis manda; el resto reparte en partes iguales.
export const CONSISTENCY_WEIGHTS = {
  cetosis: 0.4,
  proteina: 0.12,
  calorias: 0.12,
  agua: 0.12,
  pasos: 0.12,
  suplementos: 0.12,
} as const

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n))
}

export type DayConsistency = { score: number; parts: ConsistencyPart[] }

export function dayConsistency(rec: DayRecord | undefined, t: ConsistencyTargets): DayConsistency {
  const totals = dayTotals(rec)

  // Cetosis: 100% si carbs ≤ objetivo, cae linealmente a 0 al doble del objetivo.
  const cetosis = t.carbs <= 0 ? 1 : clamp01(1 - Math.max(0, totals.carbs - t.carbs) / t.carbs)

  // Proteína: crédito completo al llegar a ~85% del objetivo (pasarse está bien).
  const proteina = t.protein <= 0 ? 1 : clamp01(totals.protein / (t.protein * 0.85))

  // Calorías: OK hasta 110% del objetivo (estar por debajo respeta el déficit); 0 a 160%.
  const calorias =
    t.kcal <= 0
      ? 1
      : totals.kcal <= t.kcal * 1.1
        ? 1
        : clamp01(1 - (totals.kcal - t.kcal * 1.1) / (t.kcal * 0.5))

  // Agua y pasos: proporción al objetivo.
  const agua = t.water <= 0 ? 1 : clamp01((rec?.water ?? 0) / t.water)
  const pasos = t.steps <= 0 ? 1 : clamp01((rec?.steps ?? 0) / t.steps)

  // Suplementos: fracción tomada del día.
  const s = rec?.supplements
  const suplementos = s
    ? ((s.magnesio ? 1 : 0) + (s.omega3Almuerzo ? 1 : 0) + (s.omega3Cena ? 1 : 0)) / 3
    : 0

  const raw: Omit<ConsistencyPart, "points" | "maxPoints">[] = [
    { key: "cetosis", label: "Cetosis", weight: CONSISTENCY_WEIGHTS.cetosis, score: cetosis },
    { key: "proteina", label: "Proteína", weight: CONSISTENCY_WEIGHTS.proteina, score: proteina },
    { key: "calorias", label: "Calorías", weight: CONSISTENCY_WEIGHTS.calorias, score: calorias },
    { key: "agua", label: "Agua", weight: CONSISTENCY_WEIGHTS.agua, score: agua },
    { key: "pasos", label: "Pasos", weight: CONSISTENCY_WEIGHTS.pasos, score: pasos },
    { key: "suplementos", label: "Suplementos", weight: CONSISTENCY_WEIGHTS.suplementos, score: suplementos },
  ]

  // puntos redondeados por parámetro: el total es su suma, así el desglose cierra exacto
  const parts: ConsistencyPart[] = raw.map((p) => ({
    ...p,
    points: Math.round(p.weight * p.score * 100),
    maxPoints: Math.round(p.weight * 100),
  }))

  const score = parts.reduce((acc, p) => acc + p.points, 0)
  return { score, parts }
}
