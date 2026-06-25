# Migraciones de Supabase

Cada archivo `NNNN_*.sql` es una migración, en orden. Son **idempotentes** (se pueden
volver a correr sin romper nada).

| #    | Archivo                          | Qué crea                                        | Estado            |
|------|----------------------------------|-------------------------------------------------|-------------------|
| 0001 | `0001_init_days_progress.sql`    | `days` (registro diario), `progress` (evolución) | ✅ aplicada        |
| 0002 | `0002_recipes_checklists.sql`    | `recipes`, `checklists`                          | ✅ aplicada        |
| 0003 | `0003_plan.sql`                  | `plan` (perfil, macros, menú, suplementos editables) | ✅ aplicada        |
| 0004 | `0004_foods.sql`                 | `foods` (biblioteca de alimentos para autocompletar) | ⏳ correr en Supabase |

## Cómo aplicarlas

### Opción A — manual (la que venimos usando)
1. Supabase → **SQL Editor → New query**.
2. Pegá el contenido del/los archivo(s) que falten (en orden) y dale **Run**.

### Opción B — con Supabase CLI (opcional, para automatizar)
```bash
# una sola vez
supabase login
supabase link --project-ref umbzfzbusjdtffhxjdon
# aplicar las migraciones de esta carpeta a la base remota
supabase db push
```

## Convención
- Numerar en orden: `0003_...`, `0004_...`, etc.
- Una migración por cambio (no editar las ya aplicadas; crear una nueva).
- Siempre activar RLS y políticas `..._own` (cada usuario ve solo lo suyo).
