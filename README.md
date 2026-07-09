# Gym Tracker

Personal lifting log — mobile web (Next.js) with Postgres + Drizzle.

Domain language: [`CONTEXT.md`](./CONTEXT.md)  
Architecture decisions: [`docs/adr/`](./docs/adr/)

## Stack

- Next.js (App Router) + Tailwind — mobile web / PWA-friendly
- Postgres as source of truth, with a client write queue (later)
- Drizzle ORM for schema and migrations

## Setup

```bash
pnpm install
cp .env.example .env.local
# set DATABASE_URL in .env.local
pnpm db:migrate
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Database

Schema lives in `src/db/schema.ts`. Migrations in `drizzle/`.

```bash
pnpm db:generate      # SQL migrations from schema
pnpm db:migrate       # apply migrations
pnpm db:push          # push schema (dev)
pnpm db:studio        # Drizzle Studio
pnpm db:seed-history  # one-time history import (discardable)
```
