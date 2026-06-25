// Tipos y valores por defecto del plan editable por usuario.
import { type WeekVariantKey, WEEKLY_PLAN, SUPPLEMENTS_PROTOCOL } from "./plan-data"
import { TARGETS, WATER_GOAL_ML, STEPS_GOAL } from "./keto-data"

export type PlanProfile = {
  nombre: string
  edad: string
  peso: string
  altura: string
  pesoObjetivo: string
  objetivo: string
  actividad: string
}

export type PlanTargets = {
  kcal: number
  protein: number
  fat: number
  carbs: number
  water: number // ml
  steps: number
}

export type PlanMeal = {
  comida: string
  horario: string
  kcal: string
  prot: string
  variants: Record<WeekVariantKey, string>
}

export type PlanSupplement = {
  name: string
  marca: string
  dosis: string
  cuando: string
  porque: string
  semanas: string
}

export type PlanData = {
  profile: PlanProfile
  targets: PlanTargets
  meals: PlanMeal[]
  supplements: PlanSupplement[]
}

export const DEFAULT_PLAN: PlanData = {
  profile: {
    nombre: "Daniel",
    edad: "30",
    peso: "122",
    altura: "1.83",
    pesoObjetivo: "88–92 kg",
    objetivo: "Reducir tenor graso — Deportista de élite",
    actividad: "Caminata o trote ~1h diaria",
  },
  targets: {
    kcal: TARGETS.kcal,
    protein: TARGETS.protein,
    fat: TARGETS.fat,
    carbs: TARGETS.carbs,
    water: WATER_GOAL_ML,
    steps: STEPS_GOAL,
  },
  meals: WEEKLY_PLAN.map((m) => ({ ...m, variants: { ...m.variants } })),
  supplements: SUPPLEMENTS_PROTOCOL.map((s) => ({ ...s })),
}

// completa claves faltantes con los defaults (compatibilidad hacia adelante)
export function withDefaults(data: Partial<PlanData> | null | undefined): PlanData {
  if (!data) return DEFAULT_PLAN
  return {
    profile: { ...DEFAULT_PLAN.profile, ...(data.profile ?? {}) },
    targets: { ...DEFAULT_PLAN.targets, ...(data.targets ?? {}) },
    meals: data.meals && data.meals.length ? data.meals : DEFAULT_PLAN.meals,
    supplements: data.supplements ?? DEFAULT_PLAN.supplements,
  }
}
