# CenaRadar BG

**CenaRadar BG** is a Bulgarian grocery price comparison web app.

> Status: MVP v1.2 with demo data, manual admin panel, localStorage fallback, and optional Supabase database mode.

## Features

- Search for products like `олио`, `мляко`, `яйца`
- Compare offers across stores
- Sort low-to-high or high-to-low
- Filter by store, category, and promotions
- Quick basket comparison
- Admin panel at `/admin`
- Add custom offers manually
- Delete custom offers
- Clear custom offers
- Export custom offers as JSON
- Optional Supabase persistence
- Works without API keys using localStorage fallback

## Tech stack

- Next.js
- React
- TypeScript
- CSS
- Supabase/PostgreSQL optional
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

Admin:

```text
http://localhost:3000/admin
```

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
src/app/page.tsx              Main price comparison UI
src/app/admin/page.tsx        Admin panel for manual offer entry
src/app/api/offers/route.ts   Demo API route
src/data/offers.ts            Demo product/offer data
src/lib/search.ts             Search, filter, sort, basket logic
src/lib/customOffers.ts       localStorage save/load logic
src/lib/supabaseClient.ts     Supabase browser client
src/lib/offerStore.ts         Storage adapter: Supabase or localStorage
src/types.ts                  TypeScript types
database/schema.sql           Supabase schema
```

## How v1.2 works

The app loads built-in demo offers from `src/data/offers.ts`.

For user-created offers, it uses:

1. Supabase, if `.env.local` contains valid Supabase public env variables;
2. browser localStorage, if Supabase is not configured.

The UI does not need to know where the data comes from. It uses functions from `src/lib/offerStore.ts`.

## Next version

v1.3 should add:

- Admin review flow
- Image/PDF upload page
- AI/OCR extraction placeholder
- Convert extracted products into editable offers
