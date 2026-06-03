# Supabase setup за CenaRadar BG v1.3

v1.3 може да работи по два начина:

1. **Без Supabase** — използва browser `localStorage`.
2. **Със Supabase** — пази admin и scanner офертите в реална PostgreSQL база.

## Стъпки

1. Създай Supabase project.
2. Отвори `database/schema.sql`.
3. Копирай SQL кода в Supabase SQL Editor и го run-ни.
4. Копирай `.env.local.example` като `.env.local`.
5. Попълни:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

6. Restart на dev server-а:

```bash
npm run dev
```

## Проверка

Отвори:

```text
http://localhost:3000/admin
```

или:

```text
http://localhost:3000/scanner
```

Горе трябва да виждаш `Supabase`.

## Важно

Текущите policies са удобни за MVP, но не са production-secure.

В production трябва:

- Supabase Auth
- admin-only access
- server-side protected API routes
- service role key само на backend
