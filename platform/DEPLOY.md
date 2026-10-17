# Deploying the test environment

Free-tier stack: **Vercel Hobby** (two projects: CMS and landing), **Neon** Postgres, **Vercel Blob** for media.
The git repository root is `clean_architecture_first/`; this platform lives in `platform/`.

| App | Vercel root directory | Serves |
|---|---|---|
| CMS + admin portal | `platform/apps/cms` | `/admin`, REST/GraphQL API, media at `/api/media/file/*` |
| Landing | `platform/apps/landing` | La Maison public site (EN + `/ar`) |

The CMS build runs `pnpm run ci` (`apps/cms/vercel.json`), which applies migrations to `DATABASE_URL` before `next build`. The landing build prerenders against the CMS, so **the CMS must be deployed and reachable before the landing build**.

## Env vars

Generate secrets with `openssl rand -hex 32`. Use the same values in both projects where marked.

**CMS project**

| Var | Value |
|---|---|
| `DATABASE_URL` | Neon **pooled** connection string (`…-pooler…/neondb?sslmode=require`) |
| `PAYLOAD_SECRET` | random; also used when seeding (API keys are hashed with it) |
| `BLOB_READ_WRITE_TOKEN` | added automatically when the Blob store is connected to the project |
| `LANDING_URL` | `https://<landing>.vercel.app` (live preview + revalidation) |
| `PREVIEW_SECRET` | random, **same as landing** |
| `REVALIDATE_SECRET` | random, **same as landing** |
| `CRON_SECRET` | random |
| `JOBS_AUTORUN` | `false` (no in-process cron on serverless; scheduled publishing is off for now) |

**Landing project**

| Var | Value |
|---|---|
| `CMS_URL` | `https://<cms>.vercel.app` (no trailing slash; also read at build time for image hosts) |
| `CMS_API_KEY` | printed by the seed (see below) |
| `PREVIEW_SECRET`, `REVALIDATE_SECRET` | same as the CMS |
| `GOOGLE_PLACES_API_KEY`, `ANTHROPIC_API_KEY`, `CHAT_SECRET` | optional (live Google reviews, AI chat) |

## First deploy

1. **Neon**: create a free project (region `AWS Europe Central 1 / Frankfurt`), copy the pooled connection string.
2. **Vercel → Add New → Project**, import the GitHub repo, set Root Directory `platform/apps/cms`, region Frankfurt (`fra1`, Settings → Functions). Add the CMS env vars above; leave `LANDING_URL` as a placeholder for now.
3. In that project: **Storage → Create → Blob**, connect it to the project (all environments). This adds `BLOB_READ_WRITE_TOKEN`. Deploy (or redeploy) — migrations run during the build.
4. **Create the landing project** the same way with Root Directory `platform/apps/landing`. Note its production domain (Settings → Domains), e.g. `lamaison-landing.vercel.app`. Set `CMS_URL`, `PREVIEW_SECRET`, `REVALIDATE_SECRET`; skip the deploy until step 6.
5. **Seed** from your machine into Neon + Blob (copy `BLOB_READ_WRITE_TOKEN` from the CMS project's env vars):
   ```sh
   cd platform/apps/cms
   DATABASE_URL='<neon pooled url>' \
   PAYLOAD_SECRET='<same as CMS project>' \
   BLOB_READ_WRITE_TOKEN='<blob token>' \
   SEED_PASSWORD='<test password to share with testers>' \
   SEED_LAMAISON_DOMAINS='lamaison-landing.vercel.app' \
   pnpm seed
   ```
   Against a remote database the seed prints `CMS_API_KEY=…` instead of rewriting `apps/landing/.env.local`. `SEED_LAMAISON_DOMAINS` (comma-separated) adds the public hosts the landing app resolves La Maison by; the first one becomes the site's canonical origin.
6. Set `CMS_API_KEY` on the landing project and deploy it.
7. Set `LANDING_URL` on the CMS project to the landing domain and redeploy the CMS.

Testers sign in at `https://<cms>.vercel.app/admin` as `editor@platform.local` (La Maison tenant-admin) or `admin@platform.local` (super-admin) with `SEED_PASSWORD`.

## Redeploy

- **Code**: push to `main`; both projects rebuild. The CMS build applies new migrations first, so commit `apps/cms/src/migrations/` with schema changes. If a change touches the CMS API, let the CMS finish before the landing build.
- **Env var change**: Vercel → project → Deployments → ⋯ → Redeploy.
- **From the CLI** (after `vercel login` and `vercel link` in each app directory): `vercel deploy --prod`.
- **Reset content**: re-run step 5. It deletes and recreates only the two seeded tenants and `@platform.local` users, and prints a new `CMS_API_KEY` — update the landing project and redeploy it.

## Limits and caveats

- **Tenant routing**: the landing app picks the tenant from the `Host` header, so only the domains in `SEED_LAMAISON_DOMAINS` render La Maison. Per-commit preview URLs (`…-git-…vercel.app`) return 404. Admin live preview still works (it picks the tenant from a cookie). To add a domain later, edit the tenant's Domains in the admin.
- **Demo Agency** tenant has no public domain; add one in the admin (and a Vercel domain alias) to test it.
- **Cold starts**: Neon suspends after 5 min idle (~0.5–1 s first query); a cold CMS function takes a few seconds. Landing pages are cached and fast once warm.
- **Free limits**: Neon 0.5 GB storage, Blob 1 GB, Vercel Hobby is non-commercial. Uploads over 4.5 MB go straight from the admin to Blob (`clientUploads`).
- **Scheduled publishing** is off (`JOBS_AUTORUN=false`, no cron). To enable it, have a cron hit `GET https://<cms>.vercel.app/api/payload-jobs/run?allQueues=true` with `Authorization: Bearer $CRON_SECRET` (Vercel Hobby cron runs at most daily; cron-job.org can run every few minutes).
