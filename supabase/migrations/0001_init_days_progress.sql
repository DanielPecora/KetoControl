-- 0001 — Registro diario (days) y evolución física (progress) por usuario.
-- Aplicada el 2026-06-25. Datos privados por usuario vía RLS.

create table if not exists public.days (
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  record jsonb not null,
  updated_at timestamptz default now(),
  primary key (user_id, date)
);
alter table public.days enable row level security;
drop policy if exists "days_own" on public.days;
create policy "days_own" on public.days
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.progress (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  entry jsonb not null,
  primary key (user_id, id)
);
alter table public.progress enable row level security;
drop policy if exists "progress_own" on public.progress;
create policy "progress_own" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
