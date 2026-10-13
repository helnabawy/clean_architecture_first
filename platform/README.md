# Real-estate website platform

Multi-tenant platform for real-estate agencies. One CMS and admin portal serves many branded sites; La Maison (lamaison-re.com) is tenant #1.
Full plan: `~/.claude/plans/https-lamaison-re-com-i-built-this-buzzing-lemon.md`.

```
apps/cms        Payload 3 + Next 16: admin portal (/admin), REST/GraphQL API
apps/landing    Next 16 public sites, tenant resolved from the Host header (EN + /ar RTL)
packages/theme  token model → OKLCH palettes, contrast guard, CSS variables
```

## Run locally

```sh
pnpm install
pnpm db:up                       # Postgres 16 on :54329 (PG_PORT to change)
cp apps/cms/.env.example apps/cms/.env   # set PAYLOAD_SECRET
pnpm seed                        # 2 tenants, users, La Maison sample content
pnpm --filter cms dev            # http://localhost:3000/admin
pnpm --filter landing dev        # http://localhost:3001  (Arabic: /ar)
```

`pnpm seed` writes `apps/landing/.env.local` with the CMS service user's API key. The public site uses that key only to read drafts for preview and to submit leads.

Seed users (password `change-me-locally`, or `SEED_PASSWORD`):

| Email | Role |
|---|---|
| admin@platform.local | super-admin (all tenants) |
| editor@platform.local | tenant-admin, La Maison |
| demo@platform.local | editor, Demo Agency |

## Public site

- **Routing:** `src/proxy.ts` maps `host/[ar/]path` to `/[site]/[locale]/…`. `localhost` serves La Maison and `demo.localhost` serves the demo tenant.
- **Pages:** Home (CMS blocks), `/projects`, `/projects/[slug]`, and any CMS page at `/[slug]`. Each site also serves `robots.txt`, `sitemap.xml` (with hreflang) and `llms.txt`.
- **Publishing:** published content is cached under tenant tags, and the CMS calls `/api/revalidate` on publish.
- **Preview:** the admin's live preview enters through `/api/preview` (draft mode) and refreshes on every autosave.
- **Leads:** forms post to `/api/leads`, which validates the input and writes to the CMS with the service key.
- **Design system:** `apps/landing/src/app/catalogue.css` plus the theme tokens (La Maison uses the `privateCollection` preset). Visual decisions are recorded in `DESIGN.md`; product truth is in `PRODUCT.md`.

## Tests

```sh
pnpm --filter @platform/theme test   # palette + contrast guard across hues/modes
pnpm --filter cms test:int           # tenant isolation, roles, validation, theme drafts, scheduled publish (needs seeded DB)
pnpm --filter landing test           # URL routing and investor-facing number formats (EN/AR)
```

## Model at a glance

- **Tenants** own domains, locales (EN/AR) and AI-crawler policy.
- **Per-tenant singletons**: Brand (identity, contacts, the canonical fact sheet), Theme (tokens, compiled to CSS on save), Navigation.
- **Content**: Pages (section blocks with layout variants), Projects, Listings, Areas (nested), Developers, Posts, Agents, Testimonials, Leads.
- All content has drafts, autosave, scheduled publish, version history and live preview at mobile, tablet and desktop sizes. Publishing calls `LANDING_URL/api/revalidate` with cache tags.
- Roles: `super-admin` (platform); per tenant `tenant-admin`, `editor`, `agent`.

## Schema changes & production

- Dev pushes schema changes automatically. After changing a collection, run `pnpm --filter cms migrate:create <name>`, then `pnpm --filter cms generate:types`, and commit `apps/cms/src/migrations/`.
- Production runs `pnpm --filter cms ci`, which applies migrations and then builds.
- Scheduled publishing runs on the jobs queue. Long-running servers poll every minute in-process. On serverless hosts, set `JOBS_AUTORUN=false` and have a cron call `GET /api/payload-jobs/run?allQueues=true` with `Authorization: Bearer $CRON_SECRET`.
