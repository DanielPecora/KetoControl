# Configuración de Supabase (login + datos en la nube)

App para 2 personas. Login simple **nombre + PIN (6 dígitos)** sobre Supabase Auth.

## 1. Crear el proyecto

1. Entrá a https://supabase.com → **New project** (plan free).
2. Elegí una región cercana (ej. South America / São Paulo) y poné un **Database password** (guardalo).
3. Esperá ~2 min a que se cree.

## 2. Desactivar confirmación de email (auto-validación)

1. **Authentication → Sign In / Providers → Email**: dejá *Email* habilitado.
2. **Authentication → Settings**: desactivá **"Confirm email"** (así el registro entra al instante, sin validar nada).
3. Dejá el **mínimo de contraseña en 6** (default) → el PIN serán 6 dígitos.

## 3. Crear las tablas (SQL Editor → New query → pegar → Run)

```sql
-- Registro diario por usuario
create table if not exists public.days (
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  record jsonb not null,
  updated_at timestamptz default now(),
  primary key (user_id, date)
);
alter table public.days enable row level security;
create policy "days_own" on public.days
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Evolución física por usuario
create table if not exists public.progress (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  entry jsonb not null,
  primary key (user_id, id)
);
alter table public.progress enable row level security;
create policy "progress_own" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

## 3b. Tablas de recetas y checklists (correr este SQL también)

```sql
-- Recetas por usuario
create table if not exists public.recipes (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (user_id, id)
);
alter table public.recipes enable row level security;
create policy "recipes_own" on public.recipes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Checklists por usuario (lista de compras, Día 1, etc.)
create table if not exists public.checklists (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  data jsonb not null,
  primary key (user_id, key)
);
alter table public.checklists enable row level security;
create policy "checklists_own" on public.checklists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

## 4. Copiar las claves

**Settings → API**:
- **Project URL** → va en `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** key → va en `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Creá un archivo `.env.local` en la raíz del proyecto con este contenido (reemplazando los valores):

```
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_ANON_KEY
```

Y cargá esas mismas 2 variables en **Vercel → Project → Settings → Environment Variables** (para el deploy).

## 5. Avisarme

Pasame el **Project URL** y la **anon key** (o cargalas vos en `.env.local`) y termino de cablear el login + la sincronización en la app.

> Nota: por ahora pasan a la nube el **registro diario** y la **evolución física** (lo que es por persona). Recetas, checklists y el plan quedan locales/compartidos; los puedo migrar después si querés.
