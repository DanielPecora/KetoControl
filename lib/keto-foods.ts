// Base de alimentos keto con macros por 100 g (valores de referencia estándar).
// Carbs = carbohidratos netos. Sirve para ver la proporción de macros y si encaja en keto.

export type KetoFood = {
  name: string
  category: string
  kcal: number
  protein: number
  fat: number
  carbs: number // netos / 100 g
}

export const KETO_CATEGORIES = [
  "Carnes y aves",
  "Pescados y mariscos",
  "Huevos y lácteos",
  "Grasas y aceites",
  "Frutos secos y semillas",
  "Verduras",
  "Frutas",
  "Bebidas y condimentos",
] as const

export const KETO_FOODS_DB: KetoFood[] = [
  // Carnes y aves
  { name: "Carne vacuna magra", category: "Carnes y aves", kcal: 250, protein: 26, fat: 17, carbs: 0 },
  { name: "Bife de chorizo", category: "Carnes y aves", kcal: 290, protein: 25, fat: 21, carbs: 0 },
  { name: "Carne picada", category: "Carnes y aves", kcal: 260, protein: 24, fat: 18, carbs: 0 },
  { name: "Pollo (pechuga)", category: "Carnes y aves", kcal: 165, protein: 31, fat: 3.6, carbs: 0 },
  { name: "Pollo (muslo c/piel)", category: "Carnes y aves", kcal: 220, protein: 25, fat: 13, carbs: 0 },
  { name: "Cerdo (carré)", category: "Carnes y aves", kcal: 240, protein: 27, fat: 14, carbs: 0 },
  { name: "Panceta", category: "Carnes y aves", kcal: 540, protein: 12, fat: 52, carbs: 0 },
  { name: "Jamón crudo", category: "Carnes y aves", kcal: 240, protein: 28, fat: 14, carbs: 0 },
  { name: "Chorizo", category: "Carnes y aves", kcal: 300, protein: 15, fat: 26, carbs: 1 },
  { name: "Cordero", category: "Carnes y aves", kcal: 280, protein: 25, fat: 20, carbs: 0 },

  // Pescados y mariscos
  { name: "Salmón", category: "Pescados y mariscos", kcal: 208, protein: 20, fat: 13, carbs: 0 },
  { name: "Atún fresco", category: "Pescados y mariscos", kcal: 130, protein: 28, fat: 1, carbs: 0 },
  { name: "Atún en lata (aceite)", category: "Pescados y mariscos", kcal: 190, protein: 26, fat: 9, carbs: 0 },
  { name: "Merluza", category: "Pescados y mariscos", kcal: 90, protein: 18, fat: 1, carbs: 0 },
  { name: "Sardinas", category: "Pescados y mariscos", kcal: 210, protein: 25, fat: 11, carbs: 0 },
  { name: "Caballa", category: "Pescados y mariscos", kcal: 205, protein: 19, fat: 14, carbs: 0 },
  { name: "Camarones", category: "Pescados y mariscos", kcal: 99, protein: 24, fat: 0.3, carbs: 0.2 },

  // Huevos y lácteos
  { name: "Huevo entero", category: "Huevos y lácteos", kcal: 143, protein: 13, fat: 10, carbs: 1.1 },
  { name: "Queso cremoso", category: "Huevos y lácteos", kcal: 300, protein: 18, fat: 25, carbs: 2 },
  { name: "Queso parmesano", category: "Huevos y lácteos", kcal: 392, protein: 36, fat: 26, carbs: 3.2 },
  { name: "Queso cheddar", category: "Huevos y lácteos", kcal: 402, protein: 25, fat: 33, carbs: 1.3 },
  { name: "Mozzarella", category: "Huevos y lácteos", kcal: 280, protein: 22, fat: 22, carbs: 2.2 },
  { name: "Queso crema", category: "Huevos y lácteos", kcal: 342, protein: 6, fat: 34, carbs: 4 },
  { name: "Ricota", category: "Huevos y lácteos", kcal: 174, protein: 11, fat: 13, carbs: 3 },
  { name: "Crema de leche", category: "Huevos y lácteos", kcal: 340, protein: 2, fat: 36, carbs: 3 },
  { name: "Yogur natural entero", category: "Huevos y lácteos", kcal: 61, protein: 3.5, fat: 3.3, carbs: 4.7 },

  // Grasas y aceites
  { name: "Aceite de oliva", category: "Grasas y aceites", kcal: 884, protein: 0, fat: 100, carbs: 0 },
  { name: "Aceite de coco", category: "Grasas y aceites", kcal: 862, protein: 0, fat: 100, carbs: 0 },
  { name: "Manteca", category: "Grasas y aceites", kcal: 717, protein: 0.9, fat: 81, carbs: 0.1 },
  { name: "Palta", category: "Grasas y aceites", kcal: 160, protein: 2, fat: 15, carbs: 2 },
  { name: "Aceitunas", category: "Grasas y aceites", kcal: 115, protein: 0.8, fat: 11, carbs: 0.5 },
  { name: "Mayonesa", category: "Grasas y aceites", kcal: 680, protein: 1, fat: 75, carbs: 1.3 },

  // Frutos secos y semillas
  { name: "Nueces", category: "Frutos secos y semillas", kcal: 654, protein: 15, fat: 65, carbs: 7 },
  { name: "Almendras", category: "Frutos secos y semillas", kcal: 579, protein: 21, fat: 50, carbs: 9 },
  { name: "Maní", category: "Frutos secos y semillas", kcal: 567, protein: 26, fat: 49, carbs: 8 },
  { name: "Avellanas", category: "Frutos secos y semillas", kcal: 628, protein: 15, fat: 61, carbs: 7 },
  { name: "Semillas de chía", category: "Frutos secos y semillas", kcal: 486, protein: 17, fat: 31, carbs: 8 },
  { name: "Semillas de lino", category: "Frutos secos y semillas", kcal: 534, protein: 18, fat: 42, carbs: 2 },
  { name: "Semillas de girasol", category: "Frutos secos y semillas", kcal: 584, protein: 21, fat: 51, carbs: 11 },
  { name: "Coco rallado", category: "Frutos secos y semillas", kcal: 660, protein: 7, fat: 65, carbs: 7 },

  // Verduras
  { name: "Espinaca", category: "Verduras", kcal: 23, protein: 2.9, fat: 0.4, carbs: 1.4 },
  { name: "Lechuga", category: "Verduras", kcal: 15, protein: 1.4, fat: 0.2, carbs: 1.5 },
  { name: "Brócoli", category: "Verduras", kcal: 34, protein: 2.8, fat: 0.4, carbs: 4 },
  { name: "Coliflor", category: "Verduras", kcal: 25, protein: 1.9, fat: 0.3, carbs: 3 },
  { name: "Zucchini", category: "Verduras", kcal: 17, protein: 1.2, fat: 0.3, carbs: 2.1 },
  { name: "Champiñones", category: "Verduras", kcal: 22, protein: 3.1, fat: 0.3, carbs: 2 },
  { name: "Pepino", category: "Verduras", kcal: 15, protein: 0.7, fat: 0.1, carbs: 2.2 },
  { name: "Tomate", category: "Verduras", kcal: 18, protein: 0.9, fat: 0.2, carbs: 2.7 },
  { name: "Morrón / pimiento", category: "Verduras", kcal: 31, protein: 1, fat: 0.3, carbs: 4.2 },
  { name: "Acelga", category: "Verduras", kcal: 19, protein: 1.8, fat: 0.2, carbs: 2.1 },
  { name: "Espárragos", category: "Verduras", kcal: 20, protein: 2.2, fat: 0.1, carbs: 2 },
  { name: "Berenjena", category: "Verduras", kcal: 25, protein: 1, fat: 0.2, carbs: 3 },
  { name: "Repollo", category: "Verduras", kcal: 25, protein: 1.3, fat: 0.1, carbs: 3.3 },
  { name: "Coles de Bruselas", category: "Verduras", kcal: 43, protein: 3.4, fat: 0.3, carbs: 5 },
  { name: "Palmitos", category: "Verduras", kcal: 28, protein: 2.6, fat: 0.6, carbs: 1.5 },

  // Frutas
  { name: "Frutilla", category: "Frutas", kcal: 32, protein: 0.7, fat: 0.3, carbs: 5.5 },
  { name: "Frambuesa", category: "Frutas", kcal: 52, protein: 1.2, fat: 0.7, carbs: 6 },
  { name: "Mora", category: "Frutas", kcal: 43, protein: 1.4, fat: 0.5, carbs: 5 },
  { name: "Arándanos", category: "Frutas", kcal: 57, protein: 0.7, fat: 0.3, carbs: 12 },
  { name: "Limón", category: "Frutas", kcal: 29, protein: 1.1, fat: 0.3, carbs: 6 },

  // Bebidas y condimentos
  { name: "Café (solo)", category: "Bebidas y condimentos", kcal: 1, protein: 0.1, fat: 0, carbs: 0 },
  { name: "Té / infusión", category: "Bebidas y condimentos", kcal: 1, protein: 0, fat: 0, carbs: 0 },
  { name: "Caldo de huesos", category: "Bebidas y condimentos", kcal: 30, protein: 5, fat: 1, carbs: 0 },
  { name: "Mostaza", category: "Bebidas y condimentos", kcal: 66, protein: 4, fat: 4, carbs: 3 },
  { name: "Vinagre", category: "Bebidas y condimentos", kcal: 18, protein: 0, fat: 0, carbs: 0.6 },
]

export type MacroPercents = { fat: number; protein: number; carbs: number }

// % de las calorías que aporta cada macro (independiente de la porción)
export function macroPercents(f: KetoFood): MacroPercents {
  const fatK = f.fat * 9
  const protK = f.protein * 4
  const carbK = f.carbs * 4
  const total = fatK + protK + carbK
  if (total <= 0) return { fat: 0, protein: 0, carbs: 0 }
  return {
    fat: Math.round((fatK / total) * 100),
    protein: Math.round((protK / total) * 100),
    carbs: Math.round((carbK / total) * 100),
  }
}

export type KetoLevel = "keto" | "moderado" | "evitar"

// Clasificación según carbohidratos netos por 100 g
export function ketoLevel(f: KetoFood): KetoLevel {
  if (f.carbs <= 5) return "keto"
  if (f.carbs <= 10) return "moderado"
  return "evitar"
}

export const KETO_LEVEL_META: Record<KetoLevel, { label: string; tone: string }> = {
  keto: { label: "Keto", tone: "success" },
  moderado: { label: "Moderado", tone: "warning" },
  evitar: { label: "Con cuidado", tone: "destructive" },
}
