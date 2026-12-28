# Mika

Mika is a Pakistan-based children's frock and dress store — a mobile-first storefront built with Next.js, Prisma and PostgreSQL.

## Branding

All store identity (name, tagline, contact details, SEO copy, order prefix and browser storage keys) lives in [`src/config/brand.ts`](src/config/brand.ts). Update values there rather than hardcoding them across pages.

Design tokens (colours, fonts, radii, shadows) live in:

- `tailwind.config.ts`
- `src/app/globals.css`

## Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Prisma + PostgreSQL
- Tailwind CSS + Radix UI primitives
- NextAuth (credentials), Zustand, React Hook Form + Zod
- Uploadthing (images), Resend + React Email (transactional email)

## Local setup

```bash
npm install
# Create your own .env (database URL, NextAuth secret, email/upload keys)
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

> Database commands (`db:push`, `db:seed`, `db:reset`) are only for a database you own. Never run them against a previous client's database.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run type-check` | TypeScript type check |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |
