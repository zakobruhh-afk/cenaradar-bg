# CenaRadar BG v1.6 Patch Notes

## Added

- `validFrom` field
- `validUntil` is now paired with `validFrom`
- Gemini prompt now searches brochure headers, footers, first page, last page, and fine print for the promotion validity period
- Scanner review table now has “Валидна от” and “Валидна до”
- Admin form now has “Валидна от” and “Валидна до”
- Home offer cards show validity status
- Validity status helper:
  - active
  - upcoming
  - expired
  - unknown
- Supabase schema migration for `valid_from`

## Why

Brochure prices are only useful if the user knows when the promotion starts and ends.

## Supabase migration

Run `database/schema.sql` again. It includes:

```sql
alter table public.offers add column if not exists valid_from text;
alter table public.offers add column if not exists valid_until text;
```
