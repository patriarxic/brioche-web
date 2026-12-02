# Brioche — Homemade · Coffee & more

Website and CMS for Brioche (Σμύρνης 16, Ξάνθη): a bilingual menu catalog plus shop info.

- **Next.js 16** (App Router) for the public site — Greek at `/`, English at `/en`
- **Payload 3** in the same app for content — admin at `/admin`
- **Postgres** for storage
- **pnpm workspaces + Turborepo**

## Layout

```
apps/web          Next.js + Payload app
  src/app/(frontend)   public site
  src/app/(payload)    Payload admin + API
  src/collections      menu categories, items, option groups, media, users
  src/globals          site settings (hours, contact, delivery links)
  src/lib              data contract (types.ts) and data access (data.ts)
  src/seed             seed script + menu data imported from the previous site
packages/brand    brand colour tokens and SVGs (logo, patterns, building)
```

## Getting started

Requires Node 22+, pnpm, and Docker (for the local database).

```bash
pnpm install
cp apps/web/.env.example apps/web/.env   # then set PAYLOAD_SECRET
pnpm db:up                               # Postgres on localhost:5433
pnpm --filter @brioche/web payload migrate
pnpm seed                                # menu, hours, contact details (Greek + English)
pnpm dev                                 # http://localhost:3000
```

Open `http://localhost:3000/admin` and create the first admin user.

## Editing content

Everything on the site is editable in the admin:

- **Menu → Categories / Menu items / Option groups** — an option group (e.g. "Milk") is shared
  by many items, so a price change is made once.
- **Site settings** — hero and about text, address, phone, opening hours, delivery and social links.

Each text field has a Greek and an English value; switch locale at the top of the edit screen.
Saved changes appear on the site immediately.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run the site and admin locally |
| `pnpm build` | Production build (needs a reachable database) |
| `pnpm seed` | Load / refresh the seed content |
| `pnpm typecheck` / `pnpm lint` | Checks |
| `pnpm db:up` / `pnpm db:down` | Start / stop local Postgres |

## Deploying

The app needs `DATABASE_URL`, `PAYLOAD_SECRET` and `NEXT_PUBLIC_SITE_URL`. Run
`pnpm --filter @brioche/web payload migrate` against the production database before the first start
and after schema changes. Uploaded images are stored in `apps/web/media` — use a persistent volume,
or add a Payload storage adapter if hosting on a platform without one.
