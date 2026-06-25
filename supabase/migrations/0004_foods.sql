-- 0004 — Biblioteca de alimentos por usuario (macros por 100 g) para autocompletar en recetas.
create table if not exists public.foods (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (user_id, id)
);
alter table public.foods enable row level security;
drop policy if exists "foods_own" on public.foods;
create policy "foods_own" on public.foods
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
