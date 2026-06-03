# CenaRadar BG

**CenaRadar BG** is a first-version portfolio project for comparing grocery prices and promotions in Bulgarian stores.

> Status: MVP v1 with demo/mock data. Prices are not real and are used only for development.

## What the app does

- Search for a product, for example `олио`, `мляко`, `яйца`
- Compare offers across stores
- Sort low-to-high or high-to-low
- Filter by store, category, and promotions
- Build a quick basket and see the cheapest found offers
- Show price per unit, such as `лв/кг` or `лв/л`

## Tech stack

- Next.js
- React
- TypeScript
- CSS
- Mock data for the first version

## How to run locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## GitHub workflow

```bash
git init
git add .
git commit -m "Initial CenaRadar BG MVP"
gh repo create cenaradar-bg --public --source=. --remote=origin --push
```

After changes:

```bash
git add .
git commit -m "Describe the change"
git push
```

## Project architecture

```text
src/app/page.tsx           Main user interface
src/app/api/offers/route.ts Demo API route returning offers
src/data/offers.ts         Mock product/offer data
src/lib/search.ts          Search, filter, sort, basket logic
src/types.ts               TypeScript types
```

## Next features

1. Add Supabase database
2. Add admin screen for manual product entry
3. Add brochure image/PDF upload
4. Add OCR/AI extraction with human review
5. Add real source links and scraping only where allowed
6. Add PWA support for mobile
7. Package as a Google Play app later with a PWA wrapper

## Important note

The app should not invent prices with AI. AI can help extract and normalize products, but prices must come from real source data and should show `last checked` and source information.
