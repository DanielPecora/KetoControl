// Modelo, cálculos y persistencia de recetas
import { type FoodItem, type MacroTotals, emptyTotals } from "./keto-data"

export type Recipe = {
  id: string
  name: string
  photo: string | null
  servings: number // cuántas porciones rinde
  ingredients: FoodItem[]
  instructions: string
  createdAt: string // YYYY-MM-DD
}

// Macros totales de la receta (suma de ingredientes)
export function recipeTotals(recipe: Recipe): MacroTotals {
  return recipe.ingredients.reduce((acc, it) => {
    acc.kcal += it.kcal
    acc.protein += it.protein
    acc.fat += it.fat
    acc.carbs += it.carbs
    return acc
  }, emptyTotals())
}

// Peso total estimado (suma de cantidades en g/unidad)
export function recipeWeight(recipe: Recipe): number {
  return recipe.ingredients.reduce((s, it) => s + (it.qty || 0), 0)
}

// Escala los macros por un factor (porción)
export function scaleTotals(t: MacroTotals, factor: number): MacroTotals {
  return {
    kcal: t.kcal * factor,
    protein: t.protein * factor,
    fat: t.fat * factor,
    carbs: t.carbs * factor,
  }
}

// Piso para que una porción cuente como "comida" del plan keto
export const MIN_MEAL_PROTEIN = 25 // g (preservar músculo)
export const MIN_MEAL_KCAL = 250 // kcal

// Porción mínima recomendada: el factor de la receta para llegar al piso de proteína y calorías
export function minMealPortion(recipe: Recipe): { factor: number; reaches: boolean; computable: boolean } {
  const t = recipeTotals(recipe)
  const fp = t.protein > 0 ? MIN_MEAL_PROTEIN / t.protein : Infinity
  const fk = t.kcal > 0 ? MIN_MEAL_KCAL / t.kcal : Infinity
  const factor = Math.max(fp, fk) // hay que cumplir AMBOS pisos
  return { factor, reaches: Number.isFinite(factor) && factor <= 1, computable: Number.isFinite(factor) }
}

// ---------- persistencia ----------
const RECIPES_KEY = "keto-daniel-recipes-v1"

export function loadRecipes(): Recipe[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(RECIPES_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw) as Recipe[]
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export function saveRecipes(recipes: Recipe[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes))
  } catch {
    // ignore
  }
}
