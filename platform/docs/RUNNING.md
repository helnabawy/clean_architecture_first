# Running the platform

Three pieces make up the platform:

| Piece | Path | Port | Role |
|---|---|---|---|
| **Database** | `docker-compose.yml` (Postgres 16) | 54329 | Stores all content |
| **Backend + CMS** | `apps/cms` | 3000 | Payload 3 on Next 16: admin UI (`/admin`), REST/GraphQL API, jobs, media |
| **Landing** | `apps/landing` | 3001 | Public tenant sites, reads from the CMS API |

There is no separate backend service. The CMS app *is* the backend. Landing depends on it, and the CMS calls landing back to revalidate cached pages and to power live preview.

```
browser ──► landing :3001 ──(CMS_URL, CMS_API_KEY)──► cms :3000 ──► Postgres
                ▲                                        │
                └──── /api/revalidate, /api/preview ─────┘  (LANDING_URL)
```

## Prerequisites

- Node `>=20.18.1`
- pnpm `10.28.0` (`corepack enable`)
- Docker (for Postgres)

## Environment variables

### `apps/cms/.env` (copy from `.env.example`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string. Dev default: `postgres://postgres:postgres@localhost:54329/platform` |
| `PAYLOAD_SECRET` | Long random string. Signs sessions and tokens. |
| `LANDING_URL` | Public URL of the landing app. Used for live preview and revalidation. |
| `PREVIEW_SECRET` | Must match the value in landing. |
| `REVALIDATE_SECRET` | Must match the value in landing. |
| `CRON_SECRET` | Bearer token for an external cron calling `/api/payload-jobs/run`. |
| `JOBS_AUTORUN` | `true` on long-running servers; `false` on serverless hosts. |

### `apps/landing/.env.local` (copy from `.env.example`)

| Variable | Purpose |
|---|---|
| `CMS_URL` | Public URL of the CMS. Also whitelists the host for `next/image`. |
| `CMS_API_KEY` | API key of the CMS `service` user. Reads drafts for preview and creates leads. |
| `PREVIEW_SECRET` | Must match the CMS. |
| `REVALIDATE_SECRET` | Must match the CMS. |

`pnpm seed` generates the service user and writes `CMS_API_KEY` into `apps/landing/.env.local` for you in dev. In production, create the service user in the admin and set the key yourself.

---

## Development

### One-time setup

```sh
pnpm install
pnpm db:up                                # Postgres on :54329 (PG_PORT to change)
cp apps/cms/.env.example apps/cms/.env    # set PAYLOAD_SECRET
pnpm seed                                 # 2 tenants, users, La Maison sample content,
                                          # and writes apps/landing/.env.local
```

`docker-compose.yml` also starts MinIO (`:9000`, console `:9001`) and Mailpit (`:8025`, SMTP `:1025`). These are optional and not wired in by default.

### Run everything

Two terminals (start the CMS first, since landing fetches from it):

```sh
pnpm --filter cms dev          # http://localhost:3000/admin
pnpm --filter landing dev      # http://localhost:3001   (Arabic: /ar)
```

Or run both at once through Turbo:

```sh
pnpm dev
```

### Tenants in dev

Landing picks the tenant from the `Host` header:

- `http://localhost:3001` serves La Maison
- `http://demo.localhost:3001` serves the Demo Agency

### Seed logins

Password is `change-me-locally` (or `SEED_PASSWORD`).

| Email | Role |
|---|---|
| admin@platform.local | super-admin |
| editor@platform.local | tenant-admin, La Maison |
| demo@platform.local | editor, Demo Agency |

### Useful commands

```sh
pnpm typecheck                         # all packages
pnpm test                              # all tests (CMS tests need the seeded DB)
pnpm --filter cms test:int
pnpm --filter landing test
pnpm --filter cms generate:types       # after changing a collection
pnpm --filter cms generate:importmap   # after adding admin components
pnpm --filter cms devsafe              # dev with a cleared .next cache
pnpm db:down                           # stop containers (data kept in the pgdata volume)
```

### Changing the schema

Dev pushes schema changes to the database automatically. When a collection changes:

```sh
pnpm --filter cms migrate:create <name>
pnpm --filter cms generate:types
```

Commit the new files in `apps/cms/src/migrations/`. Production only runs migrations; it never auto-pushes.

---

## Production

Build and run each app as a long-running Node process (or container). Deploy in this order: **database → CMS → landing**.

### 1. Database

Use a managed Postgres 16 (or your own). Create an empty database and set `DATABASE_URL` for the CMS. Do not use the dev `docker-compose.yml` credentials in production.

### 2. CMS (backend)

Set the environment variables above, with real secrets:

```sh
PAYLOAD_SECRET=<long random>
DATABASE_URL=postgres://...
LANDING_URL=https://<landing public URL>
PREVIEW_SECRET=<random, shared with landing>
REVALIDATE_SECRET=<random, shared with landing>
CRON_SECRET=<random>
JOBS_AUTORUN=true
```

Build and start:

```sh
pnpm install --frozen-lockfile
pnpm --filter cms ci        # applies migrations, then builds
pnpm --filter cms start     # next start, port 3000 (set PORT to change)
```

First deploy only: create the first super-admin at `/admin` (Payload prompts when there are no users), then create the tenants, brand, theme and navigation, plus a `service` user with an API key for landing. Do **not** run `pnpm seed` against production, because it creates demo users with a known password.

**Scheduled publishing** runs on the Payload jobs queue.

- Long-running server: it polls every minute in-process (`JOBS_AUTORUN=true`).
- Serverless host: set `JOBS_AUTORUN=false` and have a cron call
  `GET https://<cms>/api/payload-jobs/run?allQueues=true` with header `Authorization: Bearer $CRON_SECRET`.

**Media** is stored on local disk (`apps/cms/media`). It must live on a persistent volume, or be moved to object storage (S3 or similar via a Payload storage adapter) before running on ephemeral or multi-instance hosts.

### 3. Landing

```sh
CMS_URL=https://<cms public URL>
CMS_API_KEY=<service user key>
PREVIEW_SECRET=<same as CMS>
REVALIDATE_SECRET=<same as CMS>
```

```sh
pnpm install --frozen-lockfile
pnpm --filter landing build
pnpm --filter landing start    # next start -p 3001
```

`CMS_URL` is read at build time for the image host whitelist, so set it before `build`.

**Domains:** each tenant's domain (e.g. `lamaison-re.com`) must be added to that tenant in the CMS and pointed at the landing app. Put a reverse proxy or load balancer (Nginx, Caddy, Cloudflare) in front, terminate TLS there, and forward the original `Host` header (or `X-Forwarded-Host`). Landing resolves the tenant from it.

### Production checklist

- [ ] All secrets are random and differ from `.env.example`
- [ ] `PREVIEW_SECRET` and `REVALIDATE_SECRET` match between CMS and landing
- [ ] `LANDING_URL` (CMS) and `CMS_URL` (landing) point to the public HTTPS URLs
- [ ] Migrations applied (`pnpm --filter cms ci` or `pnpm --filter cms migrate`)
- [ ] Media is on a persistent volume or object storage
- [ ] Scheduled-publish cron is configured if serverless
- [ ] Tenant domains are added in the CMS and DNS points to landing
- [ ] No seed users exist in the production database

### Docker note

`apps/cms/Dockerfile` is the stock Payload template. It needs `output: 'standalone'` in `apps/cms/next.config.ts` and a build context that includes the whole monorepo (the CMS depends on `packages/theme`). Until that is set up, deploy with the `pnpm` commands above.

---

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Landing shows errors or empty pages | CMS isn't running, or `CMS_URL` / `CMS_API_KEY` is wrong |
| Edits don't appear on the site | `REVALIDATE_SECRET` mismatch, or `LANDING_URL` is wrong in the CMS |
| Live preview doesn't load | `PREVIEW_SECRET` mismatch, or `LANDING_URL` is wrong |
| Images blocked by `next/image` | `CMS_URL` differs from the host serving media; rebuild landing |
| Scheduled posts never publish | Jobs aren't running: check `JOBS_AUTORUN`, or the cron and `CRON_SECRET` |
| `pnpm seed` can't connect | Postgres isn't up: `pnpm db:up`, and check `DATABASE_URL` and `PG_PORT` |
