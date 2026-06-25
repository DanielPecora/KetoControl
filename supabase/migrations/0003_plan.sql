-- 0003 — Plan editable por usuario (perfil, objetivos/macros, menú semanal, suplementos).
-- Un registro por usuario, contenido en jsonb. RLS: cada uno edita solo el suyo.

create table if not exists public.plan (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table public.plan enable row level security;
drop policy if exists "plan_own" on public.plan;
create policy "plan_own" on public.plan
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
