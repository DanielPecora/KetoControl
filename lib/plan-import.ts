// Importa una dieta en el formato del Excel "v5" (hojas Plan Semanal, Suplementos, Perfil)
// y la convierte en datos del plan del perfil.
import * as XLSX from "xlsx"
import { type WeekVariantKey } from "./plan-data"
import { type PlanMeal, type PlanSupplement, type PlanTargets, type PlanProfile } from "./plan-defaults"

export type ParsedPlan = {
  meals?: PlanMeal[]
  supplements?: PlanSupplement[]
  targets?: Partial<PlanTargets>
  profile?: Partial<PlanProfile>
}

function s(v: unknown): string {
  return String(v ?? "").trim()
}

// primer número de una fila (maneja "2.300" como miles y "160–180" → 160)
function firstNum(cells: string[]): number {
  for (const c of cells) {
    const m = c.match(/\d[\d.,]*/)
    if (!m) continue
    let t = m[0]
    if (/^\d{1,3}\.\d{3}$/.test(t)) t = t.replace(".", "") // separador de miles
    else t = t.replace(",", ".")
    const n = parseFloat(t)
    if (Number.isFinite(n) && n > 0) return n
  }
  return 0
}

function colIndex(header: string[], keys: string[]): number {
  return header.findIndex((h) => {
    const t = h.toLowerCase()
    return keys.some((k) => t.includes(k))
  })
}

export async function parsePlanXlsx(file: File): Promise<ParsedPlan> {
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" })
  const rowsOf = (re: RegExp): string[][] | null => {
    const name = wb.SheetNames.find((n) => re.test(n.toLowerCase()))
    if (!name) return null
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, defval: "" }) as unknown[][]
    return rows.map((r) => r.map((c) => s(c)))
  }

  const out: ParsedPlan = {}

  // ---------- Plan Semanal → comidas ----------
  const ps = rowsOf(/plan\s*semanal|semanal/) ?? rowsOf(/comida/)
  if (ps) {
    const hi = ps.findIndex((r) => r.some((c) => /comida/i.test(c)) && r.some((c) => /horario|lun|d[ií]a/i.test(c)))
    if (hi >= 0) {
      const h = ps[hi].map((x) => x.toLowerCase())
      const cComida = colIndex(h, ["comida"])
      const cHorario = colIndex(h, ["horario", "hora"])
      const cLmv = colIndex(h, ["lun"])
      const cMj = colIndex(h, ["mar", "jue"])
      const cSab = colIndex(h, ["sáb", "sab"])
      const cDom = colIndex(h, ["dom"])
      const cKcal = colIndex(h, ["kcal", "cal"])
      const cProt = colIndex(h, ["prote"])
      const meals: PlanMeal[] = []
      for (const r of ps.slice(hi + 1)) {
        const comidaRaw = cComida >= 0 ? r[cComida] : r[0]
        if (!/desayuno|almuerzo|merienda|cena/i.test(comidaRaw)) continue
        const variants: Record<WeekVariantKey, string> = {
          lmv: cLmv >= 0 ? r[cLmv] : "",
          mj: cMj >= 0 ? r[cMj] : "",
          sab: cSab >= 0 ? r[cSab] : "",
          dom: cDom >= 0 ? r[cDom] : "",
        }
        meals.push({
          comida: comidaRaw.replace(/[^\p{L}\s/]/gu, "").trim() || comidaRaw,
          horario: cHorario >= 0 ? r[cHorario] : "",
          kcal: cKcal >= 0 ? r[cKcal] : "",
          prot: cProt >= 0 ? r[cProt] : "",
          variants,
        })
      }
      if (meals.length) out.meals = meals
    }
  }

  // ---------- Suplementos ----------
  const sup = rowsOf(/suplement/)
  if (sup) {
    const hi = sup.findIndex((r) => r.some((c) => /suplemento/i.test(c)) && r.some((c) => /dosis|marca/i.test(c)))
    if (hi >= 0) {
      const h = sup[hi].map((x) => x.toLowerCase())
      const cN = colIndex(h, ["suplemento", "nombre"])
      const cM = colIndex(h, ["marca"])
      const cD = colIndex(h, ["dosis"])
      const cC = colIndex(h, ["cuándo", "cuando"])
      const cP = colIndex(h, ["por qué", "porque", "por que"])
      const cS = colIndex(h, ["semana"])
      const supplements: PlanSupplement[] = []
      for (const r of sup.slice(hi + 1)) {
        const name = (cN >= 0 ? r[cN] : r[0]).trim()
        if (!name) continue
        if (!/^\p{L}/u.test(name)) continue // debe empezar con letra (saltea ⚠️ 🛒 ✅ y avisos)
        if (/qué comprar|que comprar|ya ten[ée]s|^comprar|en casa/i.test(name)) continue
        if (name.length > 50) continue // las notas largas no son suplementos
        supplements.push({
          name,
          marca: cM >= 0 ? r[cM] : "",
          dosis: cD >= 0 ? r[cD] : "",
          cuando: cC >= 0 ? r[cC] : "",
          porque: cP >= 0 ? r[cP] : "",
          semanas: cS >= 0 ? r[cS] : "",
        })
      }
      if (supplements.length) out.supplements = supplements
    }
  }

  // ---------- Perfil → objetivos y datos ----------
  const perfil = rowsOf(/perfil/) ?? rowsOf(/nutriente/)
  if (perfil) {
    const rowNum = (re: RegExp): number => {
      for (const r of perfil) {
        if (r.some((c) => re.test(c.toLowerCase()))) {
          const n = firstNum(r.filter((c) => !re.test(c.toLowerCase()) || /\d/.test(c)))
          if (n) return n
        }
      }
      return 0
    }
    const rowVal = (re: RegExp): string => {
      for (const r of perfil) {
        const idx = r.findIndex((c) => re.test(c.toLowerCase()))
        if (idx >= 0) {
          const val = r.slice(idx + 1).find((c) => c.trim())
          if (val) return val.trim()
        }
      }
      return ""
    }

    const targets: Partial<PlanTargets> = {}
    const kcal = rowNum(/calor/)
    const protein = rowNum(/prote/)
    const fat = rowNum(/grasa/)
    const carbs = rowNum(/carbo|carbs|hidrato/)
    if (kcal) targets.kcal = Math.round(kcal)
    if (protein) targets.protein = Math.round(protein)
    if (fat) targets.fat = Math.round(fat)
    if (carbs) targets.carbs = Math.round(carbs)
    if (Object.keys(targets).length) out.targets = targets

    const profile: Partial<PlanProfile> = {}
    const nombre = rowVal(/^nombre$/)
    const peso = rowVal(/^peso$/)
    const altura = rowVal(/^altura$/)
    const objetivo = rowVal(/^objetivo$/)
    const actividad = rowVal(/^actividad$/)
    const pesoObjetivo = rowVal(/^peso objetivo$/)
    if (nombre) profile.nombre = nombre
    if (peso) profile.peso = peso.replace(/[^\d.]/g, "") || peso
    if (altura) profile.altura = altura.replace(/[^\d.]/g, "") || altura
    if (objetivo) profile.objetivo = objetivo
    if (actividad) profile.actividad = actividad
    if (pesoObjetivo) profile.pesoObjetivo = pesoObjetivo
    if (Object.keys(profile).length) out.profile = profile
  }

  return out
}

export function planImportSummary(p: ParsedPlan): string {
  const parts: string[] = []
  if (p.meals?.length) parts.push(`${p.meals.length} comidas`)
  if (p.supplements?.length) parts.push(`${p.supplements.length} suplementos`)
  if (p.targets && Object.keys(p.targets).length) parts.push("objetivos de macros")
  if (p.profile && Object.keys(p.profile).length) parts.push("datos de perfil")
  return parts.length ? parts.join(" · ") : "nada reconocible"
}
