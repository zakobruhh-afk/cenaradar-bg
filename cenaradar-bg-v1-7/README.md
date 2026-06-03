# CenaRadar BG

**CenaRadar BG** is a Bulgarian grocery price comparison web app.

> Status: MVP v1.7 with demo data, manual admin panel, optional Supabase, Gemini brochure/PDF scanning, promotion validity dates, and a more user-friendly homepage with cart drawer.

## Features

- Friendlier homepage message and onboarding
- Search products like `олио`, `мляко`, `яйца`
- Compare offers across stores
- Sort low-to-high or high-to-low
- Filter by store, category, and promotions
- Quick basket with detailed cheapest matches
- Top-right cart drawer
- Add offers directly to cart
- Cart shows product, price, discount, store, and validity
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

## What changed in v1.7

- Homepage starts with:
  - `Изгубен си в промоции и брошури? CenaRadar е тук за теб!`
- Quick basket is more detailed
- There is now a top-right cart button
- Cart drawer shows:
  - product
  - current price
  - discount if available
  - store
  - validity
- Products can be added to cart directly from the search results

## Important

Cart data is currently stored in browser localStorage. This is good for local MVP testing.
