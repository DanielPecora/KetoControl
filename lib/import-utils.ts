// Interpreta la información de comidas que Claude devuelve en el celular:
// texto pegado (markdown / lista / JSON), o archivos (.json, .csv, .txt, .md, .xlsx).
import { type FoodItem, uid, EATING_WINDOWS } from "./keto-data"
import { parseXlsx, type ParsedImport } from "./xlsx-utils"

export type { ParsedImport }

function num(v: unknown): number {
  if (v == null || v === "") return 0
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^\d.,-]/g, "").replace(",", "."))
  return Number.isFinite(n) ? n : 0
}

function emptyParsed(): ParsedImport {
  return {
    items: [],
    water: 0,
    steps: 0,
    notes: "",
    supplements: { magnesio: false, omega3Almuerzo: false, omega3Cena: false },
  }
}

// detecta la ventana de comida mencionada en el texto
function detectWindow(text: string): string | undefined {
  const t = text.toLowerCase()
  for (const w of EATING_WINDOWS) {
    if (t.includes(w.key)) return w.key
  }
  if (/\bdesayun/.test(t)) return "desayuno"
  if (/\balmuerz|almorz/.test(t)) return "almuerzo"
  if (/\bmerien/.test(t)) return "merienda"
  if (/\bcena|cen[ée]/.test(t)) return "cena"
  return undefined
}

// agua: acepta "2 L", "2000 ml", "1,5 litros" → siempre devuelve ml
function detectWater(text: string): number {
  const m = text.match(/agua\s*[:=]?\s*([\d.,]+)\s*(ml|l|lt|litros?)?/i)
  if (!m) return 0
  const val = num(m[1])
  const unit = (m[2] || "").toLowerCase()
  if (unit.startsWith("l")) return Math.round(val * 1000)
  return Math.round(val)
}

function detectSteps(text: string): number {
  const m = text.match(/pasos?\s*[:=]?\s*([\d.,]+)/i)
  return m ? Math.round(num(m[1])) : 0
}

// ------- JSON que Claude puede generar -------
type JsonFood = Partial<Record<"name" | "nombre" | "alimento" | "food", string>> &
  Partial<Record<"qty" | "cantidad" | "kcal" | "calorias" | "calorías" | "protein" | "proteina" | "proteína" | "fat" | "grasa" | "carbs" | "carbohidratos", number | string>>

function foodFromJson(o: JsonFood): FoodItem | null {
  const name = o.name ?? o.nombre ?? o.alimento ?? o.food
  if (!name || !String(name).trim()) return null
  return {
    id: uid(),
    name: String(name).trim(),
    qty: num(o.qty ?? o.cantidad),
    kcal: num(o.kcal ?? o.calorias ?? o["calorías"]),
    protein: num(o.protein ?? o.proteina ?? o["proteína"]),
    fat: num(o.fat ?? o.grasa),
    carbs: num(o.carbs ?? o.carbohidratos),
  }
}

function parseJson(text: string): ParsedImport | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  const out = emptyParsed()
  const arr = Array.isArray(data)
    ? data
    : ((data as Record<string, unknown>)?.items ??
        (data as Record<string, unknown>)?.alimentos ??
        (data as Record<string, unknown>)?.comidas)
  if (Array.isArray(arr)) {
    for (const o of arr) {
      const f = foodFromJson(o as JsonFood)
      if (f) out.items.push(f)
    }
  }
  if (!Array.isArray(data)) {
    const o = data as Record<string, unknown>
    out.water = num(o.water ?? o.agua)
    out.steps = num(o.steps ?? o.pasos)
    out.notes = String(o.notes ?? o.notas ?? "").trim()
    const win = String(o.window ?? o.ventana ?? "").trim().toLowerCase()
    if (win) out.window = win
  }
  return out.items.length || out.water || out.steps ? out : null
}

// ------- tabla markdown -------
const NAME_KEYS = ["alimento", "comida", "food", "nombre", "item"]
const QTY_KEYS = ["cantidad", "qty", "gramos", "porción", "porcion", "cant"]
const KCAL_KEYS = ["caloría", "caloria", "kcal", "calorie", "energía", "energia"]
const PROT_KEYS = ["proteí", "protei", "prot"]
const FAT_KEYS = ["grasa", "fat", "lípid", "lipid"]
const CARB_KEYS = ["carb", "hidrato", "hc"]

function matchCol(header: string, keys: string[]): boolean {
  const h = header.trim().toLowerCase()
  return keys.some((k) => h.includes(k))
}

function splitRow(line: string): string[] {
  return line
    .replace(/^\s*\|/, "")
    .replace(/\|\s*$/, "")
    .split("|")
    .map((c) => c.trim())
}

function isSeparator(line: string): boolean {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes("-")
}

function parseMarkdownTable(lines: string[]): FoodItem[] {
  const tableLines = lines.filter((l) => l.includes("|"))
  if (tableLines.length < 2) return []

  const header = splitRow(tableLines[0]).map((h) => h.toLowerCase())
  const col = {
    name: header.findIndex((h) => matchCol(h, NAME_KEYS)),
    qty: header.findIndex((h) => matchCol(h, QTY_KEYS)),
    kcal: header.findIndex((h) => matchCol(h, KCAL_KEYS)),
    protein: header.findIndex((h) => matchCol(h, PROT_KEYS)),
    fat: header.findIndex((h) => matchCol(h, FAT_KEYS)),
    carbs: header.findIndex((h) => matchCol(h, CARB_KEYS)),
  }
  if (col.name < 0) return []

  const items: FoodItem[] = []
  for (const line of tableLines.slice(1)) {
    if (isSeparator(line)) continue
    const cells = splitRow(line)
    const name = cells[col.name]
    if (!name) continue
    const low = name.toLowerCase()
    if (low === "total" || low.startsWith("total")) continue
    items.push({
      id: uid(),
      name,
      qty: col.qty >= 0 ? num(cells[col.qty]) : 0,
      kcal: col.kcal >= 0 ? num(cells[col.kcal]) : 0,
      protein: col.protein >= 0 ? num(cells[col.protein]) : 0,
      fat: col.fat >= 0 ? num(cells[col.fat]) : 0,
      carbs: col.carbs >= 0 ? num(cells[col.carbs]) : 0,
    })
  }
  return items
}

// ------- texto libre (viñetas / líneas) -------
// ej: "Huevos (4u): 280 kcal, 24g proteína, 20g grasa, 1g carbs"
function grab(line: string, keys: string[]): number {
  for (const k of keys) {
    // número que precede o sigue a la palabra clave
    const re = new RegExp(`([\\d.,]+)\\s*g?\\s*(?:de\\s+)?${k}|${k}\\s*[:=]?\\s*([\\d.,]+)`, "i")
    const m = line.match(re)
    if (m) return num(m[1] ?? m[2])
  }
  return 0
}

function parseFreeText(lines: string[]): FoodItem[] {
  const items: FoodItem[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const low = line.toLowerCase()
    // saltar líneas de metadatos / totales / encabezados
    if (/^(total|agua|pasos?|notas?|suplement|magnesio|omega)/.test(low)) continue
    const kcal = grab(line, ["kcal", "cal", "caloría", "caloria"])
    if (!kcal) continue // sin calorías no lo tomamos como alimento
    // nombre = texto antes del primer separador (: – - ( y antes del primer número con kcal)
    let name = line.split(/[:–—(]/)[0].trim()
    name = name.replace(/^[-*•\d.\s]+/, "").trim()
    if (!name) continue
    items.push({
      id: uid(),
      name,
      qty: grab(line, ["g", "gramos", "u", "unidad", "porción", "porcion"]),
      kcal,
      protein: grab(line, ["proteí", "protei", "prot"]),
      fat: grab(line, ["grasa", "fat", "lípid", "lipid"]),
      carbs: grab(line, ["carb", "hidrato", "hc"]),
    })
  }
  return items
}

// Parser principal de texto pegado desde Claude
export function parseClaudeText(text: string): ParsedImport {
  const trimmed = text.trim()
  if (!trimmed) return emptyParsed()

  // 1) JSON
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    const j = parseJson(trimmed)
    if (j) return j
  }
  // JSON dentro de un bloque ```json ... ```
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) {
    const j = parseJson(fence[1].trim())
    if (j) return j
  }

  const out = emptyParsed()
  const lines = trimmed.split(/\r?\n/)

  // 2) tabla markdown, si la hay
  const tableItems = parseMarkdownTable(lines)
  // 3) texto libre como respaldo
  out.items = tableItems.length ? tableItems : parseFreeText(lines)

  out.window = detectWindow(trimmed)
  out.water = detectWater(trimmed)
  out.steps = detectSteps(trimmed)

  return out
}

// Enruta un archivo según su tipo y devuelve los datos interpretados.
// Las imágenes NO se procesan acá (se manejan como foto de la comida).
export async function parseImportFile(file: File): Promise<ParsedImport> {
  const name = file.name.toLowerCase()
  if (/\.(xlsx|xls)$/.test(name) || file.type.includes("sheet")) {
    return parseXlsx(file)
  }
  if (/\.json$/.test(name) || file.type.includes("json")) {
    const txt = await file.text()
    return parseJson(txt) ?? emptyParsed()
  }
  // csv / txt / md / cualquier texto plano
  const txt = await file.text()
  if (/\.csv$/.test(name)) {
    // un CSV es básicamente una tabla; reusamos el parser de texto (detecta encabezados)
    const asTable = txt.replace(/^/gm, "|").replace(/$/gm, "|").replace(/,/g, "|")
    const viaTable = parseClaudeText(asTable)
    if (viaTable.items.length) return viaTable
  }
  return parseClaudeText(txt)
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(file.name)
}
