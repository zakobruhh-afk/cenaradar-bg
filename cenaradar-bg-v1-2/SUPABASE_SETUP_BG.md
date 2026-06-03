# Supabase setup за CenaRadar BG v1.2

v1.2 може да работи по два начина:

1. **Без Supabase** — използва browser `localStorage`, както v1.1.
2. **Със Supabase** — пази ръчно добавените оферти в реална PostgreSQL база.

## 1. Създай Supabase проект

Влез в Supabase, създай нов project и изчакай базата да се подготви.

## 2. Създай таблицата

Отвори:

```text
database/schema.sql
```

Копирай SQL кода и го пусни в Supabase SQL Editor.

## 3. Вземи API settings

В Supabase отвори:

```text
Project Settings → API
```

Трябват ти:

```text
Project URL
anon public key
```

## 4. Направи .env.local

Копирай:

```text
.env.local.example
```

като:

```text
.env.local
```

Попълни:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 5. Restart на dev server

Спри dev server-а с `Ctrl + C`, после:

```bash
npm run dev
```

## 6. Провери

Отвори:

```text
http://localhost:3000/admin
```

Горе трябва да видиш:

```text
Database mode: Supabase
```

Ако виждаш:

```text
Database mode: localStorage
```

значи `.env.local` липсва, грешен е или не си рестартирал dev server-а.

## Важно за портфолио

Тази версия използва public MVP policies, за да можем лесно да тестваме insert/delete.

За реална production версия това трябва да се заключи с:

- Supabase Auth
- admin-only роли
- protected API routes
- service role key само на сървъра
