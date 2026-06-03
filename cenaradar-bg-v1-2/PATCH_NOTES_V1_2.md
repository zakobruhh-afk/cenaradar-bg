# CenaRadar BG v1.2 Patch Notes

## Added

- Optional Supabase database support
- localStorage fallback if Supabase env variables are missing
- `database/schema.sql`
- `SUPABASE_SETUP_BG.md`
- `src/lib/supabaseClient.ts`
- `src/lib/offerStore.ts`
- Storage mode indicator in Home and Admin
- Admin save/load/delete/clear now works through one storage adapter

## Why this version matters

v1.0 proved the search UI.
v1.1 proved manual offer creation.
v1.2 introduces the real database layer.

This prepares the project for:

- AI brochure scanner
- real admin workflow
- offer review screen
- price history
- user accounts
- alerts
