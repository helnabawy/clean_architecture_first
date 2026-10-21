# Environments and deployment

Free-tier stack: **Vercel Hobby** (two projects: CMS and landing), **Neon** Postgres, **Vercel Blob** for media.
The git repository root is `clean_architecture_first/`; this platform lives in `platform/`.

| App | Vercel root directory | Serves |
|---|---|---|
| CMS + admin portal | `platform/apps/cms` | `/admin`, REST/GraphQL API, media at `/api/media/file/*` |
| Landing | `platform/apps/landing` | La Maison public site (EN + `/ar`) |

## The three environments

Each environment has its own database, media store, secrets and domains, so work in one cannot touch another.

| | Local | Staging | Production |
|---|---|---|---|
| Git branch | any | `develop` (and every other non-`main` branch / PR) | `main` |
| Vercel env scope | – (`.env` files) | **Preview** | **Production** |
| Database | Docker Postgres `localhost:54329/platform` | Neon branch `staging` | Neon branch `main` |
| Media | `apps/cms/media/` on disk | Blob store `cms-staging` | Blob store (production) |
| CMS | `http://localhost:3000` | `https://cms-staging.<domain>` | production CMS domain |
| Landing | `http://localhost:3001` | `https://staging.lamaison-re.com` | `https://lamaison-re.com` |
| Search indexing | – | blocked (`robots.txt` disallow + `X-Robots-Tag: noindex`) | per-tenant settings |

`APP_ENV` (`local` / `staging` / `production`) is derived from `VERCEL_ENV` on Vercel; set it only when self-hosting. The admin title shows `(local)` or `(staging)` outside production.

Guards in code:

- The CMS refuses to start locally against a non-localhost `DATABASE_URL` unless `ALLOW_REMOTE_DB=true` (`apps/cms/src/lib/env.ts`).
- Schema push (Payload dev auto-sync) runs only for the local Docker DB. Neon branches change only through committed migrations.
- `pnpm seed` against a remote DB needs `SEED_TARGET=staging`, or `SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes`.

## Workflow

```
feature/* ──PR──▶ develop ──(auto deploy: staging)──▶ PR ──▶ main ──(auto deploy: production)
```

Schema changes:

1. Change collections locally (Docker DB; dev push keeps it in sync).
2. `pnpm --filter cms migrate:create <name>` and commit `apps/cms/src/migrations/`.
3. Merge to `develop`: the staging CMS build (`pnpm run ci`) applies the migration to the Neon `staging` branch.
4. Merge to `main`: the production build applies it to Neon `main`.

The landing build prerenders against its CMS, so after a CMS API change let the CMS deployment of the same environment finish first.

## Local setup

```sh
cp apps/cms/.env.example apps/cms/.env       # local Docker values; no Blob token
pnpm install
pnpm db:up                                   # Postgres, MinIO, Mailpit
pnpm seed                                    # writes apps/landing/.env.local with CMS_API_KEY
pnpm dev                                     # CMS :3000, landing :3001
```

To reset local data: `pnpm db:down && docker volume rm platform_pgdata && pnpm db:up && pnpm seed`.

## Vercel env vars

Generate secrets with `openssl rand -hex 32`. **Every secret differs between Preview and Production.** API keys are hashed with `PAYLOAD_SECRET`, so a production `CMS_API_KEY` cannot work against staging.

In each project: Settings → Environment Variables. Add each var once with **Production** ticked (production values) and once with **Preview** ticked (staging values). Do not tick **Development**; local dev uses `.env` files.

**CMS project**

| Var | Production | Preview (staging) |
|---|---|---|
| `DATABASE_URL` | Neon `main` **pooled** URL | Neon `staging` **pooled** URL |
| `PAYLOAD_SECRET` | random A | random B |
| `BLOB_READ_WRITE_TOKEN` | from the production Blob store | from `cms-staging` (added automatically when connected) |
| `LANDING_URL` | `https://lamaison-re.com` | `https://staging.lamaison-re.com` |
| `PREVIEW_SECRET` | random, **same as landing Production** | random, **same as landing Preview** |
| `REVALIDATE_SECRET` | random, **same as landing Production** | random, **same as landing Preview** |
| `CRON_SECRET` | random | random |
| `JOBS_AUTORUN` | `false` | `false` |

**Landing project**

| Var | Production | Preview (staging) |
|---|---|---|
| `CMS_URL` | production CMS URL (no trailing slash) | `https://cms-staging.<domain>` |
| `CMS_API_KEY` | printed by the production seed | printed by the staging seed |
| `PREVIEW_SECRET`, `REVALIDATE_SECRET` | same as CMS Production | same as CMS Preview |
| `GOOGLE_PLACES_API_KEY`, `ANTHROPIC_API_KEY`, `CHAT_SECRET` | optional | optional (separate keys/limits advised) |

Env var changes apply only to new deployments: Deployments → ⋯ → Redeploy.

## Setting up staging (one-time)

1. **Neon**: Branches → Create branch `staging` from `main`. Copy its **pooled** connection string. (Reset it from `main` any time to refresh staging data. After a reset, re-run step 6, because staging tenant domains and API keys come from prod.)
2. **Blob**: CMS project → Storage → Create → Blob, named `cms-staging`, and connect it to **Preview** only. Edit the existing store's connection to **Production** only.
3. **CMS env vars**: add the Preview column above.
4. **Domains**: CMS project → Settings → Domains → add `cms-staging.<domain>` and set **Git Branch = `develop`**. Do the same for `staging.lamaison-re.com` in the landing project. Add the DNS records Vercel shows.
5. **Deploy the CMS staging**: push to `develop`. The build applies migrations to the `staging` branch.
6. **Seed staging** from your machine:
   ```sh
   cd platform/apps/cms
   ALLOW_REMOTE_DB=true SEED_TARGET=staging \
   DATABASE_URL='<neon staging pooled url>' \
   PAYLOAD_SECRET='<staging PAYLOAD_SECRET>' \
   BLOB_READ_WRITE_TOKEN='<cms-staging token>' \
   SEED_PASSWORD='<staging tester password>' \
   SEED_LAMAISON_DOMAINS='staging.lamaison-re.com' \
   pnpm seed
   ```
   It prints `CMS_API_KEY=…`. `SEED_LAMAISON_DOMAINS` (comma-separated) is the public host list the landing app resolves La Maison by; the first one becomes the canonical origin.
7. **Landing env vars**: add the Preview column, including that `CMS_API_KEY`. Redeploy the `develop` landing deployment.

Testers sign in at `https://cms-staging.<domain>/admin` as `editor@platform.local` (La Maison tenant-admin) or `admin@platform.local` (super-admin) with the staging `SEED_PASSWORD`.

## Production

Production already runs. To re-seed it (this **deletes and recreates** the seeded tenants and `@platform.local` users, and real content in those tenants is lost):

```sh
ALLOW_REMOTE_DB=true SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes \
DATABASE_URL='<neon main pooled url>' PAYLOAD_SECRET='<prod>' BLOB_READ_WRITE_TOKEN='<prod token>' \
SEED_PASSWORD='…' SEED_LAMAISON_DOMAINS='lamaison-re.com' pnpm seed
```

Then update the landing Production `CMS_API_KEY` and redeploy it.

## Limits and caveats

- **Tenant routing**: the landing app picks the tenant from the `Host` header, so only the domains in the tenant's Domains render La Maison. Per-commit preview URLs (`…-git-…vercel.app`) return 404; use the fixed staging domain. Admin live preview still works (it picks the tenant from a cookie).
- **Feature-branch previews** also use the Preview (staging) env vars, so they share the staging DB. A branch with an unmerged migration will migrate staging when it builds. Merge schema changes through `develop` to keep staging consistent.
- **Demo Agency** tenant has no public domain; add one in the admin (and a Vercel domain alias) to test it.
- **Cold starts**: Neon suspends after 5 min idle (~0.5–1 s first query); a cold CMS function takes a few seconds.
- **Free limits**: Neon 0.5 GB storage per project (shared by branches), Blob 1 GB, Vercel Hobby is non-commercial. Uploads over 4.5 MB go straight from the admin to Blob (`clientUploads`).
- **Scheduled publishing** is off (`JOBS_AUTORUN=false`, no cron). To enable it, have a cron hit `GET https://<cms>/api/payload-jobs/run?allQueues=true` with `Authorization: Bearer $CRON_SECRET`, one cron per environment with its own secret.
