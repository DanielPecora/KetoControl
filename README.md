# KetoControl

Aplicación web para planificar y registrar una dieta keto: comidas, macros, progreso físico y constancia, con los datos sincronizados en la nube.

<!-- Demo: add URL when deployed -->

## Qué hace y para quién

KetoControl está pensada para una persona (o una pareja) que sigue un plan keto estructurado y quiere un solo lugar para registrar el día, ver cuánto le queda por comer y medir su evolución semana a semana. Funciona desde el celular (manifest PWA) y cada usuario ve únicamente sus propios datos.

## Funcionalidades

**Registro diario**
- Pantalla **Hoy**: carga rápida de comidas, macros restantes, racha de días y adherencia.
- Deshacer el borrado de una comida, editar comidas y corregir días anteriores (con confirmación).
- Registro de entrenamiento con conversor de burpees, soga y jumping jacks a pasos equivalentes.

**Alimentos y recetas**
- Base incorporada de 402 alimentos keto con macros por 100 g y porción típica.
- 48 recetas incorporadas, más recetas propias, con análisis de macros y autocompletado de ingredientes.
- Alimentos propios guardados por usuario.

**Seguimiento**
- **Evolución física**: registro semanal anclado al miércoles, con medidas, peso y foto; comparador de fotos y carrusel.
- **Puntaje de consistencia** ponderado, con desglose en puntos.
- **Análisis**: diagnóstico automático, filtro por período, ayunos y peso diario.
- Resumen semanal y calendario de 12 semanas.

**Plan**
- Plan editable por usuario: perfil, objetivos de macros, menú y suplementos.
- **Cargar mi dieta**: importa un plan desde un archivo `.xlsx`.
- Lista de compras, ajuste del tamaño de letra.

<!-- Capturas

Agregar acá imágenes (por ejemplo en docs/screenshots/) de las siguientes pantallas:
- Hoy
- Análisis
- Evolución física
- Recetas
-->

## Stack

| Área | Tecnología |
|------|------------|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Estilos y UI | Tailwind CSS 4, shadcn/ui sobre Base UI, lucide-react |
| Backend | Supabase (Auth + Postgres con Row Level Security) |
| Importación | `xlsx` |
| Otros | Manifest PWA, Vercel Analytics, despliegue en Vercel |

## Arquitectura

```
Componentes (components/tab-*.tsx)
        │
Hooks de datos (lib/use-*.ts)  ──►  lib/supabase.ts (cliente)  ──►  Supabase Auth + Postgres (RLS)
```

- Cada pestaña es un componente cliente que consume hooks como `useToday`, `useProgress`, `useRecipes`, `useFoods`, `usePlan` y `useChecklist`. Los hooks leen y escriben directamente contra Supabase; no hay API propia.
- `useAuth` resuelve la sesión y el inicio de sesión (ver "Decisiones").

### Modelo de datos

Todas las tablas incluyen `user_id` (referencia a `auth.users`, con borrado en cascada) y guardan el contenido en columnas `jsonb`.

| Tabla | Contenido | Clave primaria |
|-------|-----------|----------------|
| `days` | Registro diario | `(user_id, date)` |
| `progress` | Evolución física semanal | `(user_id, id)` |
| `recipes` | Recetas propias | `(user_id, id)` |
| `checklists` | Lista de compras y Día 1 | `(user_id, key)` |
| `plan` | Perfil, macros, menú y suplementos | `user_id` |
| `foods` | Alimentos propios | `(user_id, id)` |

### Aislamiento por usuario (RLS)

Las seis tablas tienen Row Level Security activado y una política `<tabla>_own` que limita lectura y escritura a las filas donde `auth.uid() = user_id`, tanto en `using` como en `with check`. Por eso la clave anónima de Supabase puede estar en el cliente: sin sesión válida, la base no devuelve ni acepta datos de otros usuarios.

## Ejecutar en local

Requisitos: Node.js y un proyecto de Supabase (plan gratuito alcanza).

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Copiar `.env.example` a `.env.local` y completar las credenciales de tu proyecto (Settings → API):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_ANON_KEY
   ```
3. En Supabase, desactivar **Confirm email** (Authentication → Settings) y dejar el mínimo de contraseña en 6.
4. Aplicar las migraciones de `supabase/migrations/` en orden (`0001` a `0004`), ya sea pegándolas en el SQL Editor o con la CLI:
   ```bash
   supabase link --project-ref <tu-project-ref>
   supabase db push
   ```
   Son idempotentes. Más detalle en [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) y [`supabase/migrations/README.md`](supabase/migrations/README.md).
5. Iniciar la app:
   ```bash
   npm run dev
   ```

## Estructura del proyecto

```
app/            Layout, página principal (navegación por pestañas) y manifest PWA
components/     Pestañas (tab-*.tsx), formularios y componentes de UI
lib/            Hooks use-*.ts, cliente de Supabase, datos base (alimentos, recetas), puntaje e importación xlsx
supabase/       Migraciones SQL con RLS
public/         Íconos y recursos estáticos
```

## Decisiones y limitaciones

- **Origen del código:** la base de la interfaz se generó con [v0](https://v0.app) y luego se desarrolló a mano: modelo de datos, hooks, lógica de puntaje y análisis, importación y las pantallas funcionales.
- **Autenticación con nombre + PIN:** busca la mínima fricción para un uso personal. El nombre se normaliza y se mapea a un correo interno (`<nombre>@keto.local`) y el PIN de 6 dígitos funciona como contraseña de Supabase Auth.
  - Limitación: un PIN numérico de 6 dígitos tiene poca entropía y no hay recuperación de cuenta. Es adecuado para un uso privado de pocas personas, no para un producto público sin añadir límites de intentos, correo real o un segundo factor.
- **Fotos de evolución:** se leen como data URL y se guardan dentro del registro `jsonb`, sin Supabase Storage. Es simple, pero no escala a muchas fotos.
