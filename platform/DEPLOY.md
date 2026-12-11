# Environments and deployment

Stack: one **Hetzner Cloud** VPS running **Coolify** (git-push deploys, TLS), **Postgres 16** on that VPS, **Cloudflare R2** for media. DNS stays at GoDaddy, which also carries the company's Microsoft 365 email records. About €8–10 a month, with no compute-hour or transfer quotas.
The git repository root is `clean_architecture_first/`; this platform lives in `platform/`. Both apps build from `platform/` with their own Dockerfile.

| App | Dockerfile | Port | Serves |
|---|---|---|---|
| CMS + admin portal | `apps/cms/Dockerfile` | 3000 | `/admin`, REST/GraphQL API, media at `/api/media/file/*` |
| Landing | `apps/landing/Dockerfile` | 3001 | La Maison public site (EN + `/ar`) |

## The three environments

Each environment has its own database, bucket, secrets and domains, so work in one cannot touch another.

| | Local | Staging | Production |
|---|---|---|---|
| Git branch | any | `develop` | `main` |
| Database | Docker Postgres `localhost:54329/platform` | VPS Postgres, database `platform_staging` | VPS Postgres, database `platform_prod` |
| Media | `apps/cms/media/` on disk, or SeaweedFS bucket `cms-local` | R2 bucket `lamaison-media-staging` | R2 bucket `lamaison-media` |
| CMS | `http://localhost:3000` | `https://cms-staging.lamaison-re.com` | `https://cms.lamaison-re.com` |
| Landing | `http://localhost:3001` | `https://staging.lamaison-re.com` | `https://lamaison-re.com` |
| Search indexing | – | blocked (`robots.txt` disallow + `X-Robots-Tag: noindex`) | per-tenant settings |

`APP_ENV` (`local` / `staging` / `production`) must be set on every deployed app. The admin title shows `(local)` or `(staging)` outside production.

Guards in code:

- The CMS refuses to start locally against a non-localhost `DATABASE_URL` unless `ALLOW_REMOTE_DB=true` (`apps/cms/src/lib/env.ts`).
- Schema push (Payload dev auto-sync) runs only for the local Docker DB. Deployed databases change only through committed migrations.
- `pnpm seed` against a remote DB needs `SEED_TARGET=staging`, or `SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes`.

## Workflow

```
feature/* ──PR──▶ develop ──(Coolify auto deploy: staging)──▶ PR ──▶ main ──(Coolify auto deploy: production)
```

Schema changes:

1. Change collections locally (Docker DB; dev push keeps it in sync).
2. `pnpm --filter cms migrate:create <name>` and commit `apps/cms/src/migrations/`.
3. Merge to `develop`: the staging CMS container runs `payload migrate` on start, before it serves.
4. Merge to `main`: the production CMS does the same.

After a CMS API change, deploy the CMS first: the site reads from it on every uncached request.

## Local setup

```sh
cp apps/cms/.env.example apps/cms/.env       # local Docker values
pnpm install
pnpm db:up                                   # Postgres, SeaweedFS (S3), Mailpit
pnpm seed                                    # writes apps/landing/.env.local with CMS_API_KEY
pnpm dev                                     # CMS :3000, landing :3001
```

To test S3 storage locally, create the bucket once (`curl -X PUT http://localhost:8333/cms-local`) and uncomment the `S3_*` lines in `apps/cms/.env`.
To reset local data: `pnpm db:down && docker volume rm platform_pgdata && pnpm db:up && pnpm seed`.

## Try the images locally

Before touching a server, run the two production images on this machine with the content of your local dev site:

```sh
pnpm docker:up       # the first run builds both images: allow 15–20 minutes
```

Then open the site at <http://localhost:3001> (Arabic at `/ar`) and the admin at <http://localhost:3000/admin>, with the same login as local dev. `pnpm docker:logs` follows the logs, `pnpm docker:down` stops the two containers, and `pnpm docker:start` starts them again without rebuilding.

Before you run it:

- Stop `pnpm dev` and any other container on ports 3000 and 3001; the script names what is holding a port. If a port cannot be freed, `CMS_PORT=3210 LANDING_PORT=3211 pnpm docker:up` moves them; the site works, but live preview in the admin expects 3001.
- Local setup must have been done once (`apps/cms/.env`, `pnpm seed`).
- Docker needs about 15 GB free. Each build leaves several GB of build cache; when Docker's disk fills up, database writes fail with "No space left on device". Free the cache with `docker builder prune`.

It does what the server will do: it creates an empty database `platform_docker`, builds its schema from the committed migrations, copies the dev database's rows into it, copies `apps/cms/media` into the local S3 bucket, and starts both containers as `APP_ENV=staging`. Your dev database and media folder are only read, so `pnpm dev` works as before afterwards. Each `pnpm docker:up` starts again from a fresh copy.

What to check: pages and images load in both languages; you can sign in to the admin, upload an image, and publish a change that then shows on the site; `docker ps` shows both containers `(healthy)`. If the copy step fails on a missing column, a schema change was never turned into a migration: run `pnpm --filter cms migrate:create <name>`, commit it, and run `pnpm docker:up` again.

## One-time server setup

1. **Hetzner**: create a shared-vCPU server with 4 vCPU / 8 GB / 80 GB (CX32 or CX33, Ubuntu 24.04) in Falkenstein, Nuremberg or Helsinki, with your SSH key and the Backups add-on. In Firewall allow 22, 80, 443 from anywhere, and 8000 from your own IP until the panel has a domain.
2. **Coolify**: `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash`, open `http://<server-ip>:8000`, create the admin account at once (the first visitor becomes the owner), give the panel a domain (`panel.lamaison-re.com`) and then close port 8000. Connect the GitHub repo (GitHub App). Set Server → Concurrent builds to 1.
3. **Postgres**: Coolify → New resource → PostgreSQL, image `postgres:18-alpine` (the version the data was created on). Create the two databases, then turn on scheduled backups (daily) to an S3 destination pointing at the R2 bucket `lamaison-db-backups`.
   ```sql
   CREATE DATABASE platform_prod;
   CREATE DATABASE platform_staging;
   ```
   Apps reach it on the internal Docker network; do not expose 5432 publicly. To reach it from your machine, tunnel to the container's address:
   ```sh
   ssh -L 15432:$(ssh root@<server-ip> "docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}' <postgres-container>" | cut -d' ' -f1):5432 root@<server-ip>
   ```
4. **Cloudflare R2** (a Cloudflare account is enough; the domain does not move): create `lamaison-media`, `lamaison-media-staging`, `lamaison-db-backups`, and an R2 API token (Object Read & Write) scoped to those buckets. Buckets stay private: the CMS serves every file through Payload's access control.
5. **Apps in Coolify** (CMS and landing per environment): Build Pack = Dockerfile, Base Directory = `/platform`, Dockerfile = `apps/cms/Dockerfile` or `apps/landing/Dockerfile`, port 3000 / 3001, the domain from the table above. Both images carry a health check, so Coolify switches traffic only once the new container answers.
6. **DNS** (GoDaddy): add A records for the *new* names only (`cms`, and `staging` / `cms-staging` when you set staging up) pointing at the server IP. Leave `@`, `www`, MX and TXT alone until cutover: the MX and SPF records carry the company's Microsoft 365 email.

## Env vars

Paste-ready templates with every variable: [`apps/cms/.env.deploy.example`](apps/cms/.env.deploy.example) and [`apps/landing/.env.deploy.example`](apps/landing/.env.deploy.example). In Coolify open the app → Environment Variables → Developer view, paste, fill in.

Both apps refuse to start in staging or production when a required variable is missing, and the log names it (`apps/cms/src/lib/env.ts`, `apps/landing/src/instrumentation.ts`).

**CMS** (all runtime; the build needs none)

| Var | Production | Staging |
|---|---|---|
| `APP_ENV` | `production` | `staging` |
| `DATABASE_URL` | internal URL of `platform_prod` | internal URL of `platform_staging` |
| `PAYLOAD_SECRET` | the existing Vercel production value (stored API keys depend on it) | random |
| `S3_BUCKET` | `lamaison-media` | `lamaison-media-staging` |
| `S3_ENDPOINT` | `https://<account-id>.r2.cloudflarestorage.com` | same |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | R2 token | R2 token (a separate one is better) |
| `LANDING_URL` | `https://lamaison-re.com` | `https://staging.lamaison-re.com` |
| `PREVIEW_SECRET`, `REVALIDATE_SECRET` | new random values, **same as landing production** | new random values, **same as landing staging** |
| `JOBS_AUTORUN` | `true` (scheduled publishing runs in-process) | `true` |

**Landing**

| Var | When | Production | Staging |
|---|---|---|---|
| `APP_ENV` | build + runtime | `production` | `staging` |
| `CMS_URL` | build + runtime | `https://cms.lamaison-re.com` (no trailing slash) | `https://cms-staging.lamaison-re.com` |
| `CMS_API_KEY` | build + runtime | the existing Vercel production value | printed by the staging seed |
| `PREVIEW_SECRET`, `REVALIDATE_SECRET` | runtime | same as CMS production | same as CMS staging |
| `ANTHROPIC_API_KEY`, `CHAT_SECRET`, `GOOGLE_PLACES_API_KEY` | runtime, optional | copy from the Vercel project if set | separate keys advised |

The three build-time variables must be ticked as build variables in Coolify: the build bakes `APP_ENV` (the `noindex` header) and the CMS host (the image allow-list) into the image, so changing either needs a redeploy, not a restart. The CMS does not have to be running during the build. Other changes apply on the next restart.

## Migrating from Vercel + Neon (one-time)

The full step-by-step plan, by phase, with the checks that prove the new server holds the same data, media and pages as the old production, is in [MIGRATION.md](MIGRATION.md).

## Seeding

Seeding is for staging or a brand-new database. The migrated production is never seeded: its content comes from the copy described above.

```sh
# open the tunnel from "One-time server setup" step 3 in another terminal first
cd platform/apps/cms
ALLOW_REMOTE_DB=true SEED_TARGET=staging \
DATABASE_URL='postgres://…@localhost:15432/platform_staging' \
PAYLOAD_SECRET='<staging PAYLOAD_SECRET>' \
S3_BUCKET=lamaison-media-staging S3_ENDPOINT='…' S3_ACCESS_KEY_ID='…' S3_SECRET_ACCESS_KEY='…' \
SEED_PASSWORD='<staging tester password>' SEED_LAMAISON_DOMAINS='staging.lamaison-re.com' \
pnpm seed
```

It prints `CMS_API_KEY=…` for the landing env. `SEED_LAMAISON_DOMAINS` (comma-separated) is the public host list the landing app resolves La Maison by; the first one becomes the canonical origin. Re-seeding production (`SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes`) **deletes and recreates** the seeded tenants and `@platform.local` users.

Testers sign in at `https://cms-staging.lamaison-re.com/admin` as `editor@platform.local` (La Maison tenant-admin) or `admin@platform.local` (super-admin) with the staging `SEED_PASSWORD`.

## Limits and caveats

- **Tenant routing**: the landing app picks the tenant from the `Host` header, so only the domains in the tenant's Domains render La Maison. Admin live preview still works (it picks the tenant from a cookie).
- **Build memory**: the CMS build caps the Node heap at 3 GB (`BUILD_MAX_OLD_SPACE` build arg). Building staging and production at once on an 8 GB server can run out of memory; let Coolify queue them (Server → Concurrent builds = 1).
- **CDN**: nothing sits in front of the server. Putting Cloudflare in front later means moving the nameservers; copy every GoDaddy record first, MX and SPF included, or company email stops.
- **You own the server**: Coolify updates itself; run `apt upgrade` monthly, and test a database restore from the R2 backups once.
