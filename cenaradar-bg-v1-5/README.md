# CenaRadar BG

**CenaRadar BG** is a Bulgarian grocery price comparison web app.

> Status: MVP v1.5 with demo data, manual admin panel, optional Supabase, and Gemini brochure/PDF scanning.

## Features

- Search products like `олио`, `мляко`, `яйца`
- Compare offers across stores
- Sort low-to-high or high-to-low
- Filter by store, category, and promotions
- Quick basket comparison
- Admin panel at `/admin`
- Scanner page at `/scanner`
- Upload brochure image/PDF
- Real Gemini extraction if `GEMINI_API_KEY` is configured
- Mock fallback if no API key is configured
- Review/edit extracted products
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

Copy:

```text
.env.local.example
```

to:

```text
.env.local
```

Then add:

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-flash-latest
```

Never commit `.env.local` to GitHub.

Without `GEMINI_API_KEY`, the scanner still works, but only with mock extraction.

## Supabase setup

Read:

```text
SUPABASE_SETUP_BG.md
```

Then run:

```text
database/schema.sql
```

in Supabase SQL Editor.

## Architecture

```text
src/app/page.tsx                    Main price comparison UI
src/app/admin/page.tsx              Manual offer admin panel
src/app/scanner/page.tsx            Brochure upload/review flow
src/app/api/scan-brochure/route.ts  Gemini PDF/image extraction endpoint
src/data/offers.ts                  Demo product/offer data
src/lib/search.ts                   Search/filter/sort/basket logic
src/lib/offerStore.ts               Storage adapter: Supabase or localStorage
src/lib/brochureMock.ts             Mock extraction + draft conversion
src/lib/supabaseClient.ts           Supabase client
src/types.ts                        TypeScript types
database/schema.sql                 Supabase schema
```

## Why v1.5 exists

v1.4 used OpenAI. v1.5 switches the scanner endpoint to Gemini REST because Google AI Studio/Gemini is easier to test with a free developer key.

## Important

Gemini extraction must always go through review before saving. Brochure layouts are messy, and AI can confuse:

- old price vs new price
- product name vs brand
- package size
- unit price
- store name
