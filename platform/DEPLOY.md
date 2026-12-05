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

1. **Hetzner**: create a CX32 (4 vCPU / 8 GB, Ubuntu 24.04) in Falkenstein, Nuremberg or Helsinki, with your SSH key and the Backups add-on. In Firewall allow 22, 80, 443 only.
2. **Coolify**: `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash`, open `http://<server-ip>:8000`, create the admin account, connect the GitHub repo (GitHub App). Set Server → Concurrent builds to 1.
3. **Postgres**: Coolify → New resource → PostgreSQL 16. Create the two databases, then turn on scheduled backups (daily) to an S3 destination pointing at the R2 bucket `lamaison-db-backups`.
   ```sql
   CREATE DATABASE platform_prod;
   CREATE DATABASE platform_staging;
   ```
   Apps reach it on the internal Docker network; do not expose 5432 publicly. Use an SSH tunnel to restore or seed from your machine.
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

The three build-time variables must be ticked as build variables in Coolify: the build prerenders pages from the CMS and bakes the CMS host into the image allow-list, so changing `CMS_URL` needs a redeploy, not a restart. Other changes apply on the next restart.

## Migrating from Vercel + Neon (one-time)

The old production keeps serving visitors, untouched, until the DNS switch in step 3. Everything before that only *reads* from it.

### Rules until cutover

- Keep the work on `feat/self-host-vps`. Do not merge it into `main` or `develop`: Vercel deploys those, and this branch removes what the Vercel build needs. Point the Coolify apps at this branch for now. (Pushing the branch makes Vercel build a throwaway preview; that does not touch production.)
- At GoDaddy, do not change `@`, `www`, MX or TXT, and do not move the nameservers.
- Nothing on the server ever gets the Neon `DATABASE_URL`; Neon is only read with `pg_dump` from your machine. Run no seeds against Neon during the migration.
- Give the new apps new `PREVIEW_SECRET` / `REVALIDATE_SECRET` values, so the new CMS cannot clear the old site's cache.

### 1. Rehearsal (repeatable, no effect on the live site)

The new production gets its content **by copying the old one**: the database dump carries the tenants, users, seeded data, imported projects and leads exactly as they are today, and the media copy carries the files. **Do not run `pnpm seed` against the new production**: it deletes and recreates the seeded tenants, and the result would no longer match the live site. Each copy step below ends with a check that proves both sides are the same.

The commands use the Postgres tools from Docker, so nothing needs installing. Set `PG` to the Postgres major version Neon shows for the project (Neon console → project settings), and create the Coolify database with that same major version. Open the tunnel to the server's database in another terminal first: `ssh -L 15432:<coolify-postgres-host>:5432 root@<server-ip>`.

1. **Copy the database.** Dump Neon with the **direct** (non-pooled) URL, restore, then compare. The CMS app on the server must be stopped (or not deployed yet) from the restore until the comparison has passed.
   ```sh
   export PG=17
   docker run --rm -v "$PWD:/dump" postgres:$PG-alpine \
     pg_dump --no-owner --no-acl -Fc '<neon main direct url>' -f /dump/prod.dump
   docker run --rm -v "$PWD:/dump" postgres:$PG-alpine \
     pg_restore --no-owner --no-acl --clean --if-exists \
     -d 'postgres://USER:PASSWORD@host.docker.internal:15432/platform_prod' /dump/prod.dump
   ```
   `prod.dump` holds customer leads: keep it out of git (`*.dump` is ignored) and delete it after cutover.
2. **Check the database is identical.** For every table this compares the row count and a fingerprint of the contents; it only reads.
   ```sh
   cd platform/apps/cms
   PG_VERSION=$PG scripts/compare-db.sh '<neon main direct url>' 'postgres://USER:PASSWORD@localhost:15432/platform_prod'
   ```
   It must end with `Every table matches: same rows, same contents.` Any table it prints in capitals (`ROW COUNT DIFFERS`, `CONTENTS DIFFER`, `MISSING ON TARGET`) means the restore is incomplete: restore again. Once the CMS has started on the server it applies pending migrations and writes sessions, so later runs need `--counts-only`.
3. **Copy the media.** Keys are kept, so restored media rows resolve unchanged. Re-runnable (already-copied files are skipped).
   ```sh
   BLOB_READ_WRITE_TOKEN='<prod blob token>' S3_BUCKET=lamaison-media \
   S3_ENDPOINT='https://<account-id>.r2.cloudflarestorage.com' \
   S3_ACCESS_KEY_ID='…' S3_SECRET_ACCESS_KEY='…' \
   pnpm exec tsx scripts/copy-blob-to-s3.ts
   ```
4. **Check the media is complete**: run the same command with `--dry-run`. It must end with `Would copy 0 files`, meaning every file in the Blob store is in the bucket at the same size.
5. **CMS**: deploy it at `https://cms.lamaison-re.com` with `LANDING_URL=https://new.lamaison-re.com`. It applies any pending migrations to the restored copy on start.
6. **Landing**: add a GoDaddy A record `new` → server IP. The site picks the tenant from the hostname, so in the *new* admin open Tenants → La Maison → Domains and add `new.lamaison-re.com` **after** the existing ones (the first stays the canonical origin). Then deploy the landing app at `https://new.lamaison-re.com`.
7. **Check the site is the same.** This reads the live sitemap, requests every page (English and Arabic) from both sites and compares status, title and heading, then loads every image the new pages use through the new site, which proves site → CMS → bucket end to end.
   ```sh
   node scripts/compare-sites.mjs https://lamaison-re.com https://new.lamaison-re.com
   ```
   It must end with `All N pages match, and all N images load.` A `✗` line names the page or image that differs. `--limit 30` runs a quick sample first.
8. **Check the admin is the same**: in the new admin, sign in with your existing account and compare the totals on the Projects, Listings, Areas, Developers, Pages, Media and Leads lists with the old admin (`lamaison-admin.vercel.app`); open two or three projects, Yas Riva Reserve among them, and confirm fields and images.
9. Run the remaining checks under Verification on `new.lamaison-re.com`. Test leads and uploads made here live only in the copy and are replaced at cutover.

### 2. Cutover (about 30 minutes, at a quiet hour)

The day before, lower the TTL of the `@` and `www` records at GoDaddy to 600 seconds.

1. **Freeze**: ask editors to stop using the old admin (`lamaison-admin.vercel.app`). Anything saved there after the next step is not carried over.
2. **Final copy**: stop the CMS app in Coolify, then repeat rehearsal steps 1 to 4: dump, restore, `compare-db.sh` until every table matches, media copy, `--dry-run` showing 0 files. Start the CMS.
3. **Final site check**: re-add `new.lamaison-re.com` to the tenant's Domains (the restore replaced it) and run `compare-sites.mjs` once more. Do not go on until it reports that all pages match.
4. **Switch**: in Coolify set the CMS `LANDING_URL=https://lamaison-re.com` and restart it; add `https://lamaison-re.com` and `https://www.lamaison-re.com` to the landing app's domains. At GoDaddy change the `@` A record from `216.198.79.1` (Vercel) to the server IP. Coolify issues the certificate once the record resolves; visitors may see a certificate warning for a minute or two while it does.
5. **Verify** on the real domain, then send a test email to a company address to confirm mail is unaffected.
6. **Retire the old path**: in each Vercel project, Settings → Git → Disconnect. Only then merge `feat/self-host-vps` into `main` (and `develop`), and switch the Coolify apps to `main` / `develop`. Remove `new.lamaison-re.com` from the tenant's Domains, Coolify and GoDaddy.

**Rollback**: set the `@` A record back to `216.198.79.1`. Vercel and Neon are left exactly as they were, so the old site resumes within the TTL. Leads submitted to the new server in the meantime stay in its database only; export them from the new admin first. Keep Vercel and Neon for a week before deleting them.

### Verification

- Same state as the old production: `compare-db.sh` reports every table matching, the media `--dry-run` reports 0 files to copy, and `compare-sites.mjs` reports all pages matching and all images loading.
- Admin login works with an existing account; upload an image over 5 MB; it appears in the R2 bucket and renders on the site.
- Publish a change: the landing page updates (revalidation reaches `LANDING_URL`).
- EN and `/ar` pages, `/projects`, a project page, the chat widget and the lead form all work; the test lead appears in the admin.
- `docker ps` on the server shows both containers `(healthy)`.

## Seeding

Seeding is for staging or a brand-new database. The migrated production is never seeded: its content comes from the copy described above.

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

Testers sign in at `https://cms-staging.lamaison-re.com/admin` as `editor@platform.local` (La Maison tenant-admin) or `admin@platform.local` (super-admin) with the staging `SEED_PASSWORD`.

## Limits and caveats

- **Tenant routing**: the landing app picks the tenant from the `Host` header, so only the domains in the tenant's Domains render La Maison. Admin live preview still works (it picks the tenant from a cookie).
- **Build memory**: the CMS build caps the Node heap at 3 GB (`BUILD_MAX_OLD_SPACE` build arg). Building staging and production at once on an 8 GB server can run out of memory; let Coolify queue them (Server → Concurrent builds = 1).
- **CDN**: nothing sits in front of the server. Putting Cloudflare in front later means moving the nameservers; copy every GoDaddy record first, MX and SPF included, or company email stops.
- **You own the server**: Coolify updates itself; run `apt upgrade` monthly, and test a database restore from the R2 backups once.
