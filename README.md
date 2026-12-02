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

Production runs as a Docker image on our own server.

- **Build:** `.github/workflows/ci.yml` lints and typechecks every pull request and builds the image.
  On `main` it publishes `ghcr.io/patriarxic/brioche-web` (`latest` and a tag per commit).
- **Run:** `deploy/docker-compose.yml` is the server stack: the app, its own Postgres and a folder for
  uploaded images. Secrets live in `brioche.env` on the server (`POSTGRES_PASSWORD`, `DATABASE_URL`,
  `PAYLOAD_SECRET`), never in git. `NEXT_PUBLIC_SITE_URL` is inlined at build time and does
  nothing at runtime; a different domain is set with the `NEXT_PUBLIC_SITE_URL` build argument in CI.
- **Deploy:** `deploy/deploy.sh` runs from cron on the server, pulls a new image when there is one and
  restarts the stack. To roll back, start the stack with `BRIOCHE_TAG=sha-<commit>`.
- **Site URL:** the repository variable `SITE_URL` (Settings > Variables) is passed to the build as
  `NEXT_PUBLIC_SITE_URL` and controls canonical URLs, hreflang, Open Graph and the sitemap. Any host
  other than `briochexanthi.com` is served with `noindex` (robots meta, `X-Robots-Tag`, `Disallow: /`).
  Going live on the real domain: set `SITE_URL` to `https://briochexanthi.com`, push (or re-run the
  workflow), then route the domain to the site.
- **Database:** migrations in `apps/web/src/migrations` are applied by the app on startup.

The image is built without a database, so pages are rendered on first request and cached, then
refreshed whenever content is saved in the admin.
