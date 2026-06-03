# CenaRadar BG

**CenaRadar BG** is a Bulgarian grocery price comparison web app.

> Status: MVP v1.1 with demo data + local admin panel. Prices are not real yet and are used for development.

## v1.1 features

- Search for a product, for example `олио`, `мляко`, `яйца`
- Compare offers across stores
- Sort low-to-high or high-to-low
- Filter by store, category, and promotions
- Quick basket comparison
- Admin panel at `/admin`
- Add custom offers manually
- Save custom offers in browser localStorage
- Delete custom offers
- Export custom offers as JSON
- Responsive layout for desktop and mobile

## Tech stack

- Next.js
- React
- TypeScript
- CSS
- Browser localStorage for v1.1 custom offers

## How to run locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Admin panel:

```text
http://localhost:3000/admin
```

## Project architecture

```text
src/app/page.tsx              Main price comparison UI
src/app/admin/page.tsx        Admin panel for manual offer entry
src/app/api/offers/route.ts   Demo API route
src/data/offers.ts            Demo product/offer data
src/lib/search.ts             Search, filter, sort, basket logic
src/lib/customOffers.ts       localStorage save/load logic
src/types.ts                  TypeScript types
```

## How v1.1 works

The app has built-in demo offers inside `src/data/offers.ts`.

The `/admin` page lets the user create custom offers. These offers are saved in the browser with `localStorage`.

The homepage loads both:

1. demo offers from the code;
2. custom offers from localStorage.

Then it merges them and runs the same search, filter, sort, and basket logic over all offers.

## Why this version matters

This version prepares the project for the next big step: a real database.

The manual admin form is important because later the AI brochure scanner will fill the same offer fields automatically:

```text
Brochure image/PDF
↓
AI extracts product, price, store, category
↓
Review screen
↓
Save offer
↓
User search results
```

## Next version

v1.2 should add Supabase:

- `stores` table
- `offers` table
- `price_snapshots` table
- admin save to database instead of localStorage
