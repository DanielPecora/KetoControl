// Biblioteca de alimentos (macros por 100 g): base keto incorporada + los que carga el usuario.
import { KETO_FOODS_DB } from "./keto-foods"

export type Food = {
  id: string
  name: string
  kcal: number // por 100 g
  protein: number
  fat: number
  carbs: number
}

// alimentos incorporados (de la base keto, ya vienen por 100 g)
export const BUILTIN_FOODS: Food[] = KETO_FOODS_DB.map((f) => ({
  id: `b:${f.name}`,
  name: f.name,
  kcal: f.kcal,
  protein: f.protein,
  fat: f.fat,
  carbs: f.carbs,
}))

// macros para una cantidad en gramos
export function scaleFood(food: Pick<Food, "kcal" | "protein" | "fat" | "carbs">, grams: number) {
  const k = (grams || 0) / 100
  return {
    kcal: Math.round(food.kcal * k),
    protein: Math.round(food.protein * k * 10) / 10,
    fat: Math.round(food.fat * k * 10) / 10,
    carbs: Math.round(food.carbs * k * 10) / 10,
  }
}

export function findFoodByName(foods: Food[], name: string): Food | undefined {
  const n = name.trim().toLowerCase()
  if (!n) return undefined
  return foods.find((f) => f.name.toLowerCase() === n)
}

// unidad de medida estimada según el alimento (líquidos en ml, el resto en g)
const ML_HINTS = [
  "aceite",
  "leche",
  "crema",
  "agua",
  "caldo",
  "café",
  "cafe",
  "té ",
  "té",
  "infusión",
  "infusion",
  "vinagre",
  "salsa de soja",
  "salsa de tomate",
  "bebida",
  "vino",
]

export function foodUnit(name: string): "g" | "ml" {
  const n = name.trim().toLowerCase()
  return ML_HINTS.some((k) => n.includes(k)) ? "ml" : "g"
}
