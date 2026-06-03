# CenaRadar BG

**CenaRadar BG** is a Bulgarian grocery price comparison web app.

> Status: MVP v1.6 with demo data, manual admin panel, optional Supabase, Gemini brochure/PDF scanning, and promotion validity dates.

## Features

- Search products like `олио`, `мляко`, `яйца`
- Compare offers across stores
- Sort low-to-high or high-to-low
- Filter by store, category, and promotions
- Quick basket comparison
- Admin panel at `/admin`
- Scanner page at `/scanner`
- Upload brochure image/PDF
- Gemini extraction if `GEMINI_API_KEY` is configured
- Extract promotion validity: `validFrom` and `validUntil`
- Mock fallback if no API key is configured
- Review/edit extracted products before saving
- Save approved extracted offers
- Optional Supabase persistence
- localStorage fallback

## Run locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Scanner:

```text
http://localhost:3000/scanner
```

## Gemini scanner setup

Create `.env.local`:

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-flash-latest
```

Never commit `.env.local` to GitHub.

## Supabase setup

Run:

```text
database/schema.sql
```

in Supabase SQL Editor.

If you already ran the older schema, v1.6 adds:

```sql
valid_from text
valid_until text
```

## Architecture

```text
src/app/page.tsx                    Main price comparison UI
src/app/admin/page.tsx              Manual offer admin panel
src/app/scanner/page.tsx            Brochure upload/review flow
src/app/api/scan-brochure/route.ts  Gemini PDF/image extraction endpoint
src/data/offers.ts                  Demo product/offer data
src/lib/search.ts                   Search/filter/sort/basket/validity logic
src/lib/offerStore.ts               Storage adapter: Supabase or localStorage
src/lib/brochureMock.ts             Mock extraction + draft conversion
src/lib/supabaseClient.ts           Supabase client
src/types.ts                        TypeScript types
database/schema.sql                 Supabase schema
```

## Why v1.6 matters

Store brochures usually show a validity period, for example:

```text
Валидно от 03.06 до 09.06
```

A price comparison app needs this because a price without a date can mislead users. v1.6 asks Gemini to extract the brochure-wide validity period and applies it to products when possible.

## Important

AI extraction must always go through review before saving. Brochure layouts are messy, and AI can confuse:

- old price vs new price
- product name vs brand
- package size
- unit price
- store name
- promotion validity dates
