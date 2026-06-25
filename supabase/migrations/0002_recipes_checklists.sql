-- 0002 — Recetas (recipes) y checklists (lista de compras, Día 1) por usuario.
-- Aplicada el 2026-06-25. Datos privados por usuario vía RLS.

create table if not exists public.recipes (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (user_id, id)
);
alter table public.recipes enable row level security;
drop policy if exists "recipes_own" on public.recipes;
create policy "recipes_own" on public.recipes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.checklists (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  data jsonb not null,
  primary key (user_id, key)
);
alter table public.checklists enable row level security;
drop policy if exists "checklists_own" on public.checklists;
create policy "checklists_own" on public.checklists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
