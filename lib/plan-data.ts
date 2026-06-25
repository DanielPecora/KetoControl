// Contenido del plan keto de Daniel, transcripto del Excel "plan_keto_daniel_v5.xlsx"
// (nutricionista Macarena). Fuente de verdad para las solapas de referencia de la app.

export const PLAN_META = {
  titulo: "Plan Keto — Daniel",
  nutricionista: "Macarena",
  inicio: "24 de junio de 2026",
  duracion: "12 semanas",
}

// ---------- Perfil ----------
export const PROFILE_ROWS: { label: string; value: string }[] = [
  { label: "Nombre", value: "Daniel" },
  { label: "Edad", value: "30 años" },
  { label: "Peso", value: "122 kg" },
  { label: "Altura", value: "1.83 m" },
  { label: "IMC actual", value: "35.8 (Obesidad I)" },
  { label: "IMC objetivo", value: "24–26 (Peso saludable)" },
  { label: "Peso objetivo", value: "88–92 kg (élite deportivo)" },
  { label: "Objetivo", value: "Reducir tenor graso — Deportista de élite" },
  { label: "Actividad", value: "Caminata o trote ~1h diaria" },
  { label: "Intolerancia", value: "Harina en exceso (inflamación)" },
  { label: "Inicio plan", value: "24/06/2026" },
  { label: "Duración", value: "12 semanas" },
]

export const GOAL_S12 = "105–109 kg"
export const GOAL_FINAL = "88–92 kg"

// ---------- Fases del plan ----------
export const PHASES: { fase: string; periodo: string; desc: string }[] = [
  { fase: "Fase 1: Adaptación", periodo: "Semanas 1–2", desc: "Inicio keto estricto. Posible keto-flu. Hidratación máxima." },
  { fase: "Fase 2: Cetosis activa", periodo: "Semanas 3–8", desc: "Cuerpo en cetosis plena. Máxima quema de grasa." },
  { fase: "Fase 3: Consolidación", periodo: "Semanas 9–12", desc: "Ajuste y mantenimiento. Evaluar resultados." },
  { fase: "Fase 4: Transición", periodo: "Semana 13+", desc: "Salida gradual a dieta variada ~2500 kcal sin efecto rebote." },
]

// ---------- Objetivos calóricos y macros ----------
export const MACRO_TARGETS: { macro: string; objetivo: string; nota: string }[] = [
  { macro: "Calorías diarias", objetivo: "~2.300 kcal", nota: "Déficit de ~500–700 kcal sobre TDEE" },
  { macro: "Proteínas", objetivo: "160–180 g/día", nota: "1.4g por kg de peso — preserva músculo" },
  { macro: "Grasas", objetivo: "160–180 g/día", nota: "Fuente principal de energía en cetosis" },
  { macro: "Carbohidratos netos", objetivo: "20–30 g/día", nota: "Para mantener cetosis estricta" },
  { macro: "Fibra mínima", objetivo: "25 g/día", nota: "Verduras de hoja, semillas de chía" },
]

// ---------- Plan semanal de comidas ----------
export const WEEK_VARIANTS = [
  { key: "lmv", label: "Lun / Mié / Vie" },
  { key: "mj", label: "Mar / Jue" },
  { key: "sab", label: "Sábado" },
  { key: "dom", label: "Domingo" },
] as const

export type WeekVariantKey = (typeof WEEK_VARIANTS)[number]["key"]

export const WEEKLY_PLAN: {
  comida: string
  horario: string
  kcal: string
  prot: string
  variants: Record<WeekVariantKey, string>
}[] = [
  {
    comida: "Desayuno",
    horario: "9–10h",
    kcal: "~380 kcal",
    prot: "~28g",
    variants: {
      lmv: "Huevos revueltos (3) c/ manteca + queso cremoso + café/té s/azúcar",
      mj: "Omelette (3 huevos) c/ espinaca + queso + café/té",
      sab: "Huevos fritos (3) + panceta + café/té s/azúcar",
      dom: "Huevos pochados (3) + palta + infusión",
    },
  },
  {
    comida: "Almuerzo",
    horario: "13–14h",
    kcal: "~520 kcal",
    prot: "~45g",
    variants: {
      lmv: "Pollo al horno 200g + ensalada (lechuga, tomate cherry, aceite oliva)",
      mj: "Carré de cerdo 200g a la plancha + zucchini salteado + brócoli",
      sab: "Carré de cerdo 200g al horno + ensalada verde + aceite oliva",
      dom: "Milanesa de carne s/rebozar 200g + ensalada mixta",
    },
  },
  {
    comida: "Merienda",
    horario: "17h",
    kcal: "~200 kcal",
    prot: "~8g",
    variants: {
      lmv: "Nueces (30g) + infusión s/azúcar",
      mj: "Carré de cerdo 180g a la plancha + coliflor en puré c/ manteca",
      sab: "Queso tybo o cuartirolo 50g + aceitunas",
      dom: "Almendras 30g + café/té",
    },
  },
  {
    comida: "Cena",
    horario: "22–23h",
    kcal: "~520 kcal",
    prot: "~44g",
    variants: {
      lmv: "Pescado 180g (merluza/atún) al horno + espinaca salteada + aceite oliva",
      mj: "Carne picada magra 180g salteada + coliflor en puré c/ manteca",
      sab: "Pollo 180g a la plancha + champiñones salteados + ensalada",
      dom: "Carne vacuna 180g + brócoli al vapor + manteca",
    },
  },
]

export const WEEKLY_PLAN_NOTE =
  "Beber 2.5–3 litros de agua diarios. Suplementar electrolitos (sodio, potasio, magnesio) en semanas 1–2. Evitar cereales, pan, papa, arroz, azúcar, fruta (excepto palta y frutos rojos en poca cantidad)."

// ---------- Nutrientes diarios (promedio del plan) ----------
export const NUTRIENTS_BY_MEAL: {
  meal: string
  kcal: number
  protein: number
  fat: number
  carbs: number
  fiber: number
}[] = [
  { meal: "🌅 Desayuno (9–10h)", kcal: 380, protein: 28, fat: 30, carbs: 2, fiber: 1 },
  { meal: "🥗 Almuerzo (13–14h)", kcal: 540, protein: 44, fat: 32, carbs: 4, fiber: 4 },
  { meal: "🕔 Merienda (17h)", kcal: 200, protein: 8, fat: 17, carbs: 2, fiber: 1 },
  { meal: "🌙 Cena (22–23h)", kcal: 530, protein: 43, fat: 34, carbs: 3, fiber: 4 },
]

export const NUTRIENTS_TOTAL = { kcal: 1650, protein: 123, fat: 113, carbs: 11, fiber: 10 }

export const NUTRIENTS_COMPARE: {
  nutriente: string
  objetivo: string
  consumo: string
  diff: string
  estado: string
}[] = [
  { nutriente: "Calorías", objetivo: "2.300 kcal", consumo: "1650 kcal", diff: "-650 kcal", estado: "✅ En rango" },
  { nutriente: "Proteínas", objetivo: "160–180 g", consumo: "123 g", diff: "-47 g", estado: "✅ En rango" },
  { nutriente: "Grasas", objetivo: "160–180 g", consumo: "113 g", diff: "-57 g", estado: "✅ En rango" },
  { nutriente: "Carbs netos", objetivo: "20–30 g", consumo: "11 g", diff: "-14 g", estado: "✅ En cetosis" },
  { nutriente: "Fibra", objetivo: "≥ 25 g", consumo: "10 g", diff: "-15 g", estado: "⚠️ Agregar chía" },
]

export const NUTRIENTS_NOTE =
  "Peso actualizado a 122 kg (jun 2026). El plan mantiene 2.300 kcal con déficit de ~600 kcal sobre tu TDEE estimado de ~2.900 kcal. Objetivo semana 12: 107–109 kg."

// ---------- Porciones y macros (tabla de alimentos) ----------
export type FoodRef = {
  name: string
  portion: number // g o unidad de referencia
  kcal: number
  protein: number
  fat: number
  carbs: number
  group: "Proteínas" | "Grasas" | "Verduras keto"
}

export const FOOD_DB: FoodRef[] = [
  { name: "Pollo pechuga", portion: 200, kcal: 220, protein: 42, fat: 4.8, carbs: 0, group: "Proteínas" },
  { name: "Carne vacuna magra (nalga)", portion: 200, kcal: 264, protein: 40, fat: 10, carbs: 0, group: "Proteínas" },
  { name: "Atún/merluza al horno", portion: 180, kcal: 190, protein: 38, fat: 3, carbs: 0, group: "Proteínas" },
  { name: "Salmón rosado", portion: 200, kcal: 310, protein: 42, fat: 16, carbs: 0, group: "Proteínas" },
  { name: "Carne picada magra", portion: 180, kcal: 252, protein: 36, fat: 11, carbs: 0, group: "Proteínas" },
  { name: "Huevo entero", portion: 60, kcal: 86, protein: 7.2, fat: 6, carbs: 0.4, group: "Proteínas" },
  { name: "Panceta", portion: 50, kcal: 220, protein: 8, fat: 21, carbs: 0, group: "Proteínas" },
  { name: "Carré de cerdo", portion: 200, kcal: 266, protein: 38, fat: 13, carbs: 0, group: "Proteínas" },
  { name: "Jamón crudo / pavo fiambre", portion: 50, kcal: 82, protein: 11, fat: 4, carbs: 0.5, group: "Proteínas" },
  { name: "Palta", portion: 100, kcal: 160, protein: 2, fat: 15, carbs: 1.8, group: "Grasas" },
  { name: "Queso cremoso", portion: 50, kcal: 148, protein: 9, fat: 12, carbs: 0.5, group: "Grasas" },
  { name: "Queso tybo / cuartirolo", portion: 50, kcal: 155, protein: 10, fat: 12, carbs: 0.5, group: "Grasas" },
  { name: "Aceite de oliva", portion: 15, kcal: 133, protein: 0, fat: 15, carbs: 0, group: "Grasas" },
  { name: "Manteca", portion: 15, kcal: 108, protein: 0.1, fat: 12, carbs: 0, group: "Grasas" },
  { name: "Nueces", portion: 30, kcal: 196, protein: 4.6, fat: 19.6, carbs: 1, group: "Grasas" },
  { name: "Almendras", portion: 30, kcal: 174, protein: 6.3, fat: 15, carbs: 2.2, group: "Grasas" },
  { name: "Aceitunas", portion: 30, kcal: 42, protein: 0.3, fat: 4.2, carbs: 0.6, group: "Grasas" },
  { name: "Lechuga / ensalada mixta", portion: 100, kcal: 15, protein: 1.4, fat: 0.2, carbs: 1.5, group: "Verduras keto" },
  { name: "Espinaca", portion: 100, kcal: 23, protein: 2.9, fat: 0.4, carbs: 1.4, group: "Verduras keto" },
  { name: "Brócoli", portion: 100, kcal: 34, protein: 2.8, fat: 0.4, carbs: 4.1, group: "Verduras keto" },
  { name: "Coliflor", portion: 100, kcal: 25, protein: 1.9, fat: 0.3, carbs: 3.5, group: "Verduras keto" },
  { name: "Zucchini / zapallito", portion: 100, kcal: 17, protein: 1.2, fat: 0.3, carbs: 2.1, group: "Verduras keto" },
  { name: "Champiñones", portion: 100, kcal: 22, protein: 3.1, fat: 0.3, carbs: 2, group: "Verduras keto" },
  { name: "Tomate cherry", portion: 50, kcal: 18, protein: 0.4, fat: 0.2, carbs: 2.7, group: "Verduras keto" },
]

// ---------- Alimentos keto: permitidos / prohibidos ----------
export const KETO_ALLOWED: { group: string; detail: string }[] = [
  { group: "Carnes y proteínas", detail: "Res, pollo, cerdo, pescado, mariscos, huevos — sin límite calórico" },
  { group: "Lácteos grasos", detail: "Queso duro, crema, manteca, queso crema — 50–100g/día" },
  { group: "Grasas saludables", detail: "Aceite de oliva, palta, nueces, almendras, aceite de coco" },
  { group: "Verduras bajas en carbos", detail: "Lechuga, espinaca, brócoli, coliflor, zucchini, pepino, champiñones" },
  { group: "Bebidas", detail: "Agua, café/té sin azúcar, caldo de huesos, agua con gas" },
  { group: "Condimentos", detail: "Sal, pimienta, ajo, hierbas, mostaza sin azúcar, mayonesa casera" },
  { group: "Fruta (con moderación)", detail: "Palta (diario), frutos rojos: frutilla, arándanos (1 puñado)" },
]

export const KETO_FORBIDDEN: { group: string; detail: string }[] = [
  { group: "Harinas y cereales", detail: "Pan, pasta, arroz, avena, galletas — alto contenido de carbos" },
  { group: "Azúcar y dulces", detail: "Azúcar, miel, gaseosas, jugos, golosinas — rompen cetosis" },
  { group: "Tubérculos", detail: "Papa, batata, mandioca — muy alto en almidón" },
  { group: "Frutas dulces", detail: "Banana, manzana, uva, mango — fructosa eleva glucosa" },
  { group: "Legumbres", detail: "Lentejas, garbanzos, porotos — carbos moderados-altos" },
  { group: "Alcohol", detail: "Cerveza, vino dulce — interfiere cetosis (vodka/whisky: mínimo)" },
  { group: "Productos light/diet", detail: "Generalmente tienen maltodextrina o azúcares ocultos" },
]

// ---------- Lista de compras ----------
export type ShopItem = { id: string; group: string; name: string; qty: string; para: string }

export const SHOPPING_LIST: ShopItem[] = [
  { id: "s1", group: "Proteínas", name: "Pechuga de pollo", qty: "1.2 kg", para: "Almuerzo y cena x3" },
  { id: "s2", group: "Proteínas", name: "Carne vacuna magra (nalga/cuadril)", qty: "1 kg", para: "Almuerzo/cena" },
  { id: "s3", group: "Proteínas", name: "Carne picada magra", qty: "500 g", para: "Cena" },
  { id: "s4", group: "Proteínas", name: "Carré de cerdo", qty: "600 g", para: "Almuerzo y cena Ma/Ju + Sáb" },
  { id: "s5", group: "Proteínas", name: "Merluza o atún fresco", qty: "500 g", para: "Cena" },
  { id: "s6", group: "Proteínas", name: "Salmón rosado", qty: "400 g", para: "Sábado almuerzo" },
  { id: "s7", group: "Proteínas", name: "Huevos", qty: "18 unid.", para: "Desayuno diario" },
  { id: "s8", group: "Proteínas", name: "Panceta", qty: "200 g", para: "Desayuno extra grasa" },
  { id: "s9", group: "Proteínas", name: "Jamón crudo / fiambre pavo", qty: "200 g", para: "Merienda" },
  { id: "s10", group: "Lácteos y grasas", name: "Queso cremoso", qty: "200 g", para: "Desayuno" },
  { id: "s11", group: "Lácteos y grasas", name: "Queso tybo o cuartirolo", qty: "200 g", para: "Merienda y desayuno" },
  { id: "s12", group: "Lácteos y grasas", name: "Manteca", qty: "200 g", para: "Cocción y sabor" },
  { id: "s13", group: "Verduras", name: "Lechuga / mix ensalada", qty: "2 unid.", para: "Ensaladas diarias" },
  { id: "s14", group: "Verduras", name: "Brócoli", qty: "500 g", para: "Guarnición" },
  { id: "s15", group: "Verduras", name: "Espinaca", qty: "400 g", para: "Desayuno y cena" },
  { id: "s16", group: "Verduras", name: "Coliflor", qty: "500 g", para: "Puré cetogénico" },
  { id: "s17", group: "Verduras", name: "Zucchini / zapallito", qty: "4 unid.", para: "Guarnición" },
  { id: "s18", group: "Verduras", name: "Champiñones", qty: "300 g", para: "Cena sábado" },
  { id: "s19", group: "Verduras", name: "Tomate cherry", qty: "300 g", para: "Ensaladas" },
  { id: "s20", group: "Verduras", name: "Palta", qty: "6 unid.", para: "Desayuno domingo + merienda" },
  { id: "s21", group: "Verduras", name: "Aceitunas", qty: "1 frasco", para: "Merienda" },
  { id: "s22", group: "Frutos secos y extras", name: "Nueces", qty: "200 g", para: "Merienda Lu/Mi/Vi" },
  { id: "s23", group: "Frutos secos y extras", name: "Almendras", qty: "200 g", para: "Merienda domingo" },
  { id: "s24", group: "Frutos secos y extras", name: "Aceite de oliva", qty: "500 ml", para: "Aderezos y cocción" },
  { id: "s25", group: "Frutos secos y extras", name: "Sal, pimienta, ajo, hierbas", qty: "c/n", para: "Condimentos" },
]

// ---------- Suplementos ----------
export type Supplement = {
  name: string
  marca: string
  dosis: string
  cuando: string
  porque: string
  semanas: string
}

export const SUPPLEMENTS_PROTOCOL: Supplement[] = [
  {
    name: "Magnesio + Complejo B",
    marca: "Supradyn Magnesio (Bayer)",
    dosis: "2 comprimidos / día",
    cuando: "🌙 A la noche con la cena (22–23h)",
    porque: "Previene calambres y keto-flu. El complejo B apoya el metabolismo energético en cetosis.",
    semanas: "Todo el plan",
  },
  {
    name: "Omega 3 (EPA/DHA)",
    marca: "Natufarma",
    dosis: "2 cápsulas / día",
    cuando: "🍽️ 1 con el almuerzo + 1 con la cena",
    porque: "Antiinflamatorio, salud cardiovascular y mejora la composición corporal en keto.",
    semanas: "Todo el plan",
  },
  {
    name: "Sodio / Potasio (electrolitos)",
    marca: "Sin marca — sal + caldo casero",
    dosis: "¼ cdita sal extra + 1 taza caldo/día",
    cuando: "☀️ Durante el día, especialmente semanas 1–4",
    porque: "En keto se pierden electrolitos por orina. Evita fatiga, mareos y keto-flu intenso.",
    semanas: "Semanas 1–4 (crítico)",
  },
  {
    name: "Vitamina D3",
    marca: "Farmacia (cualquier marca)",
    dosis: "1 comp. 1000–2000 UI / día",
    cuando: "🌅 Con el desayuno (9–10h) — con grasa para absorber",
    porque: "Keto y baja exposición solar → deficiencia probable. D3 apoya inmunidad, músculo y ánimo.",
    semanas: "Todo el plan",
  },
]

export const SUPPLEMENTS_NOTE =
  "Todos los suplementos deben tomarse CON COMIDA para mejor absorción. El magnesio a la noche también mejora la calidad del sueño. En semanas 1–2 priorizá los electrolitos — son clave para pasar el keto-flu."

export const SUPPLEMENTS_SHOPPING: { status: "tengo" | "comprar" | "casa"; text: string }[] = [
  { status: "tengo", text: "Supradyn Magnesio (Bayer) — llegó" },
  { status: "tengo", text: "Natufarma Omega 3 — llegó" },
  { status: "comprar", text: "Vitamina D3 1000–2000 UI — cualquier farmacia, económica" },
  { status: "casa", text: "Sal fina + caldo de huesos/verduras casero — sin costo adicional" },
]

// ---------- Día 1: protocolo de desintoxicación ----------
export const DAY1_SECTIONS: {
  title: string
  items: { accion: string; como: string }[]
}[] = [
  {
    title: "☀️ Antes de levantarte / al despertar",
    items: [
      { accion: "Agua tibia con limón", como: "Tomá 1 vaso grande (300ml) de agua tibia con el jugo de ½ limón en ayunas. Activa el hígado y empieza la limpieza digestiva." },
      { accion: "No café todavía", como: "Esperá al menos 30 minutos antes del café. El agua con limón primero es clave para hidratar el cuerpo tras el ayuno nocturno." },
      { accion: "Pesate en ayunas", como: "Registrá tu peso en Evolución. Este es tu punto de partida oficial: 122 kg." },
    ],
  },
  {
    title: "🍳 Desayuno (9–10h) — primera comida keto",
    items: [
      { accion: "Qué comer", como: "3 huevos revueltos con manteca + queso cremoso. Café o té SIN azúcar, sin leche (podés agregar unas gotas de crema de leche)." },
      { accion: "Qué NO hacer", como: "No comer pan, tostadas, galletitas, fruta, jugo, ni nada con azúcar o harina. Hoy es el corte total." },
      { accion: "Hidratación", como: "Con el desayuno tomá otro vaso de agua. Objetivo del día: 3 litros." },
      { accion: "Sal extra", como: "Agregá sal a tus huevos sin miedo. En keto el cuerpo elimina sodio rápido — la sal es tu amiga el día 1." },
    ],
  },
  {
    title: "🕐 Durante el día — desintoxicación activa",
    items: [
      { accion: "Agua constante", como: "Un vaso cada hora aproximadamente. Si tomás menos de 2.5L el día 1 vas a sentir dolor de cabeza fuerte." },
      { accion: "Eliminá lo prohibido", como: "Sacá de tu casa o de tu vista: pan, galletitas, arroz, pasta, azúcar, gaseosas, jugos. Si no está a mano, no lo comés." },
      { accion: "Caldo de huesos o agua con sal", como: "Si en algún momento sentís mareo o debilidad, tomá un caldo de verduras o agua con una pizca de sal. Repone electrolitos al instante." },
      { accion: "No saltear comidas", como: "El día 1 es crítico: comé en todos tus horarios aunque no tengas hambre. Esto regula el metabolismo y evita el keto-flu severo." },
      { accion: "Magnesio por la noche", como: "Tomá el Supradyn Magnesio antes de dormir. Reduce calambres y mejora el sueño en la noche de adaptación." },
    ],
  },
  {
    title: "🚶 Ejercicio día 1",
    items: [
      { accion: "Caminata suave 30–45 min", como: "Caminá a paso moderado entre las 11h y las 13h, antes del almuerzo. Esto acelera el agotamiento de glucógeno y entrás más rápido a cetosis." },
      { accion: "Nada intenso", como: "No corras, no hagas gym el día 1. El cuerpo está en transición energética. La caminata es suficiente y óptima." },
      { accion: "Llevá agua", como: "Siempre agua durante la caminata. El día 1 la deshidratación es más probable que en cualquier otro día." },
    ],
  },
  {
    title: "🌙 Cena y cierre del día 1 (22–23h)",
    items: [
      { accion: "Cena keto completa", como: "Pescado (merluza/atún) 180g al horno + espinaca salteada con aceite de oliva. Liviano pero completo." },
      { accion: "Sin snacks nocturnos", como: "Después de la cena, nada más. Agua sola. El ayuno nocturno de 10–12h es parte del protocolo." },
      { accion: "Magnesio antes de dormir", como: "Supradyn Magnesio con un vaso de agua. Clave para la noche 1." },
      { accion: "Anotá cómo te sentiste", como: "En Evolución / Notas escribí: energía, hambre, algún síntoma. Esto ayuda a ajustar el plan en los primeros días." },
    ],
  },
]

export const DAY1_WARNING =
  "Si sentís dolor de cabeza, mareos, fatiga o calambres → ES NORMAL. Tomá agua con sal, caldo o Supradyn Magnesio. NO es razón para abandonar el plan. Dura 2–3 días máximo."

export const DAY1_CHECKLIST: { id: string; text: string }[] = [
  { id: "d1", text: "Agua con limón en ayunas" },
  { id: "d2", text: "Me pesé en ayunas y lo anoté" },
  { id: "d3", text: "Desayuno keto sin carbos" },
  { id: "d4", text: "Tomé 3 litros de agua durante el día" },
  { id: "d5", text: "Almuerzo keto completo" },
  { id: "d6", text: "Caminata 30–45 min" },
  { id: "d7", text: "Merienda keto" },
  { id: "d8", text: "Cena keto completa" },
  { id: "d9", text: "Tomé el Supradyn Magnesio" },
  { id: "d10", text: "Anoté cómo me sentí en Evolución" },
]
