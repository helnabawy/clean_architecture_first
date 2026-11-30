# Environments and deployment

Stack: one **Hetzner Cloud** VPS running **Coolify** (git-push deploys, TLS), **Postgres 16** on that VPS, **Cloudflare R2** for media, **Cloudflare** DNS/CDN in front. About €8–10 a month, with no compute-hour or transfer quotas.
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
| CMS | `http://localhost:3000` | `https://cms-staging.<domain>` | `https://cms.<domain>` |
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

The landing build prerenders against its CMS, so deploy the CMS first and let it come up before the landing build starts.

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

## One-time server setup

1. **Hetzner**: create a CX32 (4 vCPU / 8 GB, Ubuntu 24.04) in Falkenstein, Nuremberg or Helsinki, with your SSH key and the Backups add-on. In Firewall allow 22, 80, 443 only.
2. **Coolify**: `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash`, open `http://<server-ip>:8000`, create the admin account, connect the GitHub repo (GitHub App).
3. **Postgres**: Coolify → New resource → PostgreSQL 16. Create the two databases, then turn on scheduled backups (daily) to an S3 destination pointing at an R2 bucket `lamaison-db-backups`.
   ```sql
   CREATE DATABASE platform_prod;
   CREATE DATABASE platform_staging;
   ```
   Apps reach it on the internal Docker network (`postgres://...@<coolify-postgres-host>:5432/platform_prod`); do not expose 5432 publicly. Use an SSH tunnel for seeding from your machine.
4. **Cloudflare**: add the domain, move nameservers. In R2 create `lamaison-media`, `lamaison-media-staging`, `lamaison-db-backups`, and an R2 API token (Object Read & Write) scoped to those buckets. Buckets stay private: the CMS serves every file through Payload's access control.
5. **Apps in Coolify** (four: CMS and landing, each for production and staging): Build Pack = Dockerfile, Base Directory = `/platform`, Dockerfile = `apps/cms/Dockerfile` or `apps/landing/Dockerfile`, branch `main` or `develop`, port 3000 / 3001, the domain from the table above. Mark the landing `CMS_URL`, `CMS_API_KEY` and `APP_ENV` as **build variables** (the build prerenders against the CMS).
6. **DNS**: in Cloudflare add proxied (orange) A records for each domain to the server IP, SSL mode **Full (strict)**.

## Env vars

Generate secrets with `openssl rand -hex 32`. **Every secret differs between staging and production.** API keys are hashed with `PAYLOAD_SECRET`, so a production `CMS_API_KEY` cannot work against staging.

**CMS**

| Var | Production | Staging |
|---|---|---|
| `APP_ENV` | `production` | `staging` |
| `DATABASE_URL` | internal URL of `platform_prod` | internal URL of `platform_staging` |
| `PAYLOAD_SECRET` | random A | random B |
| `S3_BUCKET` | `lamaison-media` | `lamaison-media-staging` |
| `S3_ENDPOINT` | `https://<account-id>.r2.cloudflarestorage.com` | same |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | R2 token | R2 token (a separate one is better) |
| `LANDING_URL` | `https://lamaison-re.com` | `https://staging.lamaison-re.com` |
| `PREVIEW_SECRET` | random, **same as landing production** | random, **same as landing staging** |
| `REVALIDATE_SECRET` | random, **same as landing production** | random, **same as landing staging** |
| `JOBS_AUTORUN` | `true` (scheduled publishing runs in-process) | `true` |

**Landing**

| Var | Production | Staging |
|---|---|---|
| `APP_ENV` (build + runtime) | `production` | `staging` |
| `CMS_URL` (build + runtime) | production CMS URL (no trailing slash) | `https://cms-staging.<domain>` |
| `CMS_API_KEY` (build + runtime) | printed by the production seed | printed by the staging seed |
| `PREVIEW_SECRET`, `REVALIDATE_SECRET` | same as CMS production | same as CMS staging |
| `GOOGLE_PLACES_API_KEY`, `ANTHROPIC_API_KEY`, `CHAT_SECRET` | optional | optional (separate keys/limits advised) |

Env var changes apply on the next deploy (Coolify → Redeploy).

## Migrating from Vercel + Neon (one-time)

1. **Database**: once Neon accepts connections, dump each branch with the **direct** (non-pooled) URL and restore into the VPS (through an SSH tunnel):
   ```sh
   pg_dump --no-owner --no-acl -Fc '<neon main direct url>' -f prod.dump
   pg_restore --no-owner --no-acl -d '<platform_prod url>' prod.dump
   ```
   Repeat for `staging` → `platform_staging`. Compare row counts of a few tables (`tenants`, `projects`, `media`) between Neon and the VPS.
2. **Media**: copy each Blob store into its R2 bucket. Keys are kept, so restored media rows resolve unchanged. Re-runnable; `--dry-run` lists what it would copy.
   ```sh
   cd platform/apps/cms
   BLOB_READ_WRITE_TOKEN='<prod blob token>' S3_BUCKET=lamaison-media \
   S3_ENDPOINT='https://<account-id>.r2.cloudflarestorage.com' \
   S3_ACCESS_KEY_ID='…' S3_SECRET_ACCESS_KEY='…' \
   pnpm exec tsx scripts/copy-blob-to-s3.ts
   ```
3. **Deploy** the CMS apps, then the landing apps, on temporary `*.sslip.io` or test subdomains and check them (see Verification).
4. **Cut over**: point the Cloudflare DNS records at the VPS. Keep Vercel and Neon untouched for a week as a fallback, then delete them.

### Verification

- Admin login works; upload an image over 5 MB; it appears in the R2 bucket and renders on the site.
- Publish a change: the landing page updates (revalidation reaches `LANDING_URL`).
- EN and `/ar` pages, `/projects`, a project page, the chat widget and the lead form all work.
- Staging `robots.txt` disallows everything and responses carry `X-Robots-Tag: noindex`.

## Seeding

```sh
ssh -L 15432:<coolify-postgres-host>:5432 root@<server-ip>   # tunnel in another terminal
cd platform/apps/cms
ALLOW_REMOTE_DB=true SEED_TARGET=staging \
DATABASE_URL='postgres://…@localhost:15432/platform_staging' \
PAYLOAD_SECRET='<staging PAYLOAD_SECRET>' \
S3_BUCKET=lamaison-media-staging S3_ENDPOINT='…' S3_ACCESS_KEY_ID='…' S3_SECRET_ACCESS_KEY='…' \
SEED_PASSWORD='<staging tester password>' SEED_LAMAISON_DOMAINS='staging.lamaison-re.com' \
pnpm seed
```

It prints `CMS_API_KEY=…` for the landing env. `SEED_LAMAISON_DOMAINS` (comma-separated) is the public host list the landing app resolves La Maison by; the first one becomes the canonical origin. Re-seeding production (`SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes`) **deletes and recreates** the seeded tenants and `@platform.local` users.

Testers sign in at `https://cms-staging.<domain>/admin` as `editor@platform.local` (La Maison tenant-admin) or `admin@platform.local` (super-admin) with the staging `SEED_PASSWORD`.

## Limits and caveats

- **Tenant routing**: the landing app picks the tenant from the `Host` header, so only the domains in the tenant's Domains render La Maison. Admin live preview still works (it picks the tenant from a cookie).
- **Build memory**: the CMS build caps the Node heap at 3 GB (`BUILD_MAX_OLD_SPACE` build arg). Building staging and production at once on an 8 GB server can run out of memory; let Coolify queue them (Server → Concurrent builds = 1).
- **Uploads**: Cloudflare's free plan caps request bodies at 100 MB.
- **You own the server**: Coolify updates itself; run `apt upgrade` monthly, and test a database restore from the R2 backups once.
