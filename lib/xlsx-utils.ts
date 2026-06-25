import * as XLSX from "xlsx"
import { type DayRecord, type FoodItem, uid, type Store, dayTotals } from "./keto-data"

// Mapea encabezados flexibles a campos
function pick(row: Record<string, unknown>, keys: string[]): unknown {
  for (const k of Object.keys(row)) {
    const norm = k.toString().trim().toLowerCase()
    for (const key of keys) {
      if (norm === key.toLowerCase() || norm.includes(key.toLowerCase())) {
        return row[k]
      }
    }
  }
  return undefined
}

function num(v: unknown): number {
  if (v == null || v === "") return 0
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."))
  return Number.isFinite(n) ? n : 0
}

export type ParsedImport = {
  items: FoodItem[]
  water: number
  steps: number
  notes: string
  window?: string // ventana de comida detectada (desayuno/almuerzo/merienda/cena)
  supplements: { magnesio: boolean; omega3Almuerzo: boolean; omega3Cena: boolean }
}

// claves de columnas (búsqueda por "incluye", insensible a may/min y acentos sueltos)
const COL_NAME = ["alimento", "ingrediente", "comida", "food", "nombre", "item", "producto", "plato"]
const COL_QTY = ["cantidad", "porción", "porcion", "gramos", "peso", "qty", "cant"]
const COL_KCAL = ["caloría", "caloria", "kcal", "calorie", "energía", "energia"]
const COL_PROT = ["proteí", "protei", "prot"]
const COL_FAT = ["grasa", "fat", "lípid", "lipid"]
const COL_CARB = ["carbohidrato", "carbs", "carb", "hidrato"]

function findCol(header: string[], keys: string[]): number {
  return header.findIndex((h) => {
    const t = h.trim().toLowerCase()
    return t !== "" && keys.some((k) => t.includes(k))
  })
}

function firstNumberAfter(row: unknown[], from: number): number {
  for (let i = from + 1; i < row.length; i++) {
    const v = num(row[i])
    if (v) return v
  }
  return 0
}

function isDivider(name: string): boolean {
  const low = name.toLowerCase()
  return low.startsWith("total") || /^-{2,}/.test(name) || name.includes("---") || /^[#*\s]+$/.test(name)
}

// Parsea un archivo xlsx/csv y extrae alimentos + metadatos.
// Detecta la fila de encabezado (tolera títulos arriba) y varios nombres de columna.
export async function parseXlsx(file: File): Promise<ParsedImport> {
  const buf = await file.arrayBuffer()
  const wb = XLSX.read(buf, { type: "array" })
  const items: FoodItem[] = []
  let water = 0
  let steps = 0
  let notes = ""
  const supplements = { magnesio: false, omega3Almuerzo: false, omega3Cena: false }

  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", blankrows: false })

    // 1) localizar la fila de encabezado: tiene una columna de nombre + al menos una de macro
    let headerIdx = -1
    let col: { name: number; qty: number; kcal: number; protein: number; fat: number; carbs: number } | null = null
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i].map((c) => String(c))
      const nameC = findCol(r, COL_NAME)
      const kcalC = findCol(r, COL_KCAL)
      const protC = findCol(r, COL_PROT)
      const fatC = findCol(r, COL_FAT)
      const carbC = findCol(r, COL_CARB)
      if (nameC >= 0 && (kcalC >= 0 || protC >= 0 || fatC >= 0 || carbC >= 0)) {
        headerIdx = i
        col = { name: nameC, qty: findCol(r, COL_QTY), kcal: kcalC, protein: protC, fat: fatC, carbs: carbC }
        break
      }
    }

    // 2) filas de datos
    if (headerIdx >= 0 && col) {
      for (let i = headerIdx + 1; i < rows.length; i++) {
        const r = rows[i]
        const name = String(r[col.name] ?? "").trim()
        if (!name || isDivider(name)) continue
        const kcal = col.kcal >= 0 ? num(r[col.kcal]) : 0
        const protein = col.protein >= 0 ? num(r[col.protein]) : 0
        const fat = col.fat >= 0 ? num(r[col.fat]) : 0
        const carbs = col.carbs >= 0 ? num(r[col.carbs]) : 0
        const qty = col.qty >= 0 ? num(r[col.qty]) : 0
        // saltar divisores/categorías sin ningún valor
        if (!kcal && !protein && !fat && !carbs && !qty) continue
        items.push({ id: uid(), name, qty, kcal, protein, fat, carbs })
      }
    }

    // 3) metadatos (filas clave/valor: "Agua | 2000", "Pasos | 8000", etc.)
    for (const r of rows) {
      for (let c = 0; c < r.length; c++) {
        const t = String(r[c]).trim().toLowerCase()
        if (!t) continue
        if (t.includes("agua") || t.includes("hidrata")) {
          const v = firstNumberAfter(r, c)
          if (v) water = Math.max(water, v)
        }
        if (t.includes("pasos") || t === "steps") {
          const v = firstNumberAfter(r, c)
          if (v) steps = Math.max(steps, v)
        }
      }
    }
  }

  return { items, water, steps, notes, supplements }
}

function isTrue(v: unknown): boolean {
  if (v === true) return true
  const s = String(v).trim().toLowerCase()
  return s === "si" || s === "sí" || s === "x" || s === "true" || s === "1" || s === "ok"
}

// Exporta todo el store a un archivo xlsx
export function exportStore(store: Store): void {
  const wb = XLSX.utils.book_new()

  // Hoja resumen por día
  const resumen = Object.values(store)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((rec) => {
      const t = dayTotals(rec)
      return {
        Fecha: rec.date,
        Calorías: Math.round(t.kcal),
        Proteína: Math.round(t.protein),
        Grasa: Math.round(t.fat),
        "Carbs netos": Math.round(t.carbs * 10) / 10,
        Agua: rec.water,
        Pasos: rec.steps,
        Magnesio: rec.supplements.magnesio ? "Sí" : "No",
        "Omega-3 almuerzo": rec.supplements.omega3Almuerzo ? "Sí" : "No",
        "Omega-3 cena": rec.supplements.omega3Cena ? "Sí" : "No",
        Notas: rec.notes,
      }
    })
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumen), "Resumen")

  // Hoja de detalle de alimentos
  const detalle: Record<string, unknown>[] = []
  Object.values(store)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((rec) => {
      rec.meals.forEach((meal) => {
        meal.items.forEach((it) => {
          detalle.push({
            Fecha: rec.date,
            Ventana: meal.window,
            Alimento: it.name,
            Cantidad: it.qty,
            Calorías: it.kcal,
            Proteína: it.protein,
            Grasa: it.fat,
            "Carbs netos": it.carbs,
          })
        })
      })
    })
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detalle), "Alimentos")

  XLSX.writeFile(wb, `keto-daniel-${new Date().toISOString().slice(0, 10)}.xlsx`)
}

// Importa un xlsx con historial completo (hoja Resumen + Alimentos) al store
export async function importHistorial(file: File, store: Store): Promise<Store> {
  const buf = await file.arrayBuffer()
  const wb = XLSX.read(buf, { type: "array" })
  const next: Store = { ...store }

  // Agrupa alimentos por fecha desde hoja "Alimentos" si existe
  const alimentosSheet = wb.Sheets["Alimentos"] || wb.Sheets[wb.SheetNames.find((n) => /aliment/i.test(n)) || ""]
  if (alimentosSheet) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(alimentosSheet, { defval: "" })
    for (const row of rows) {
      const fecha = String(pick(row, ["Fecha", "Date"]) || "").trim()
      if (!fecha) continue
      if (!next[fecha]) {
        next[fecha] = {
          date: fecha,
          meals: [],
          water: 0,
          steps: 0,
          supplements: { magnesio: false, omega3Almuerzo: false, omega3Cena: false },
          notes: "",
        }
      }
      const ventana = String(pick(row, ["Ventana", "Window"]) || "almuerzo").trim() || "almuerzo"
      let meal = next[fecha].meals.find((m) => m.window === ventana)
      if (!meal) {
        meal = { id: uid(), photo: null, window: ventana, items: [] }
        next[fecha].meals.push(meal)
      }
      const name = pick(row, ["Alimento", "Comida"])
      if (name && String(name).trim()) {
        meal.items.push({
          id: uid(),
          name: String(name).trim(),
          qty: num(pick(row, ["Cantidad"])),
          kcal: num(pick(row, ["Calorías", "Calorias", "Kcal"])),
          protein: num(pick(row, ["Proteína", "Proteina"])),
          fat: num(pick(row, ["Grasa"])),
          carbs: num(pick(row, ["Carbs netos", "Carbs"])),
        })
      }
    }
  }

  // Metadatos desde hoja "Resumen"
  const resumenSheet = wb.Sheets["Resumen"] || wb.Sheets[wb.SheetNames.find((n) => /resumen/i.test(n)) || ""]
  if (resumenSheet) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(resumenSheet, { defval: "" })
    for (const row of rows) {
      const fecha = String(pick(row, ["Fecha", "Date"]) || "").trim()
      if (!fecha) continue
      if (!next[fecha]) {
        next[fecha] = {
          date: fecha,
          meals: [],
          water: 0,
          steps: 0,
          supplements: { magnesio: false, omega3Almuerzo: false, omega3Cena: false },
          notes: "",
        }
      }
      next[fecha].water = num(pick(row, ["Agua"]))
      next[fecha].steps = num(pick(row, ["Pasos"]))
      const notas = pick(row, ["Notas"])
      if (notas && String(notas).trim()) next[fecha].notes = String(notas).trim()
      next[fecha].supplements.magnesio = isTrue(pick(row, ["Magnesio"]))
      next[fecha].supplements.omega3Almuerzo = isTrue(pick(row, ["Omega-3 almuerzo", "Omega almuerzo"]))
      next[fecha].supplements.omega3Cena = isTrue(pick(row, ["Omega-3 cena", "Omega cena"]))
    }
  }

  return next
}
