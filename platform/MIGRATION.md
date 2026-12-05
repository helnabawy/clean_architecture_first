# Migration plan: Vercel + Neon → Hetzner server + Cloudflare R2

One-time plan to move lamaison-re.com, with its data and current state, off Vercel and Neon. Tick the boxes as you go. Day-to-day operations after the move are in [DEPLOY.md](DEPLOY.md).

The live site keeps running on Vercel, untouched, until Phase 9. Everything before that only **reads** from it.

## 0. Where things stand

### What moves where

Measured on the live production on 5 Dec 2026:

| What | Today | Size today | Goes to | Room there |
|---|---|---|---|---|
| Database (content, users, leads) | Neon, Postgres **18.7**, US East | 43 MB, 286 tables | Postgres 18 on the Hetzner server | 80 GB disk |
| Media (images, CVs) | Vercel Blob | 494 MB, 5,493 files, largest 3.6 MB | Cloudflare R2 bucket | 10 GB free tier (about 5% used) |
| CMS + admin | Vercel, `lamaison-admin.vercel.app` | – | Docker container on the server, `cms.lamaison-re.com` | – |
| Public site | Vercel, `lamaison-re.com` | 394 sitemap pages (EN + AR) | Docker container on the server, same domain | – |
| DNS and email | GoDaddy + Microsoft 365 | – | **stays at GoDaddy** | – |

The 10 GB Cloudflare allowance is for **media files** in R2. The database is not on Cloudflare: it runs on the server, where 43 MB is negligible.

Content to expect after the copy: 1 tenant, 6 users, 168 projects, 74 developers, 31 areas, 12 posts, 8 pages, 2 listings, 1,077 media items, 26 chats, 5 job applications, 1 lead.

### Already done

- [x] Code runs without Vercel: S3/R2 storage, Dockerfiles, start-up checks, health checks (branch `feat/self-host-vps`, pushed to GitHub).
- [x] Both images built and run locally with real content (`pnpm docker:up`).
- [x] Check scripts written and tested: `compare-db.sh`, `copy-blob-to-s3.ts --dry-run`, `compare-sites.mjs`.

### Rules until cutover (Phase 9)

- Do not merge `feat/self-host-vps` into `main` or `develop`. Vercel deploys those, and this branch removes what the Vercel build needs.
- At GoDaddy, do not change `@`, `www`, MX or TXT, and do not move the nameservers. MX and SPF carry the company's Microsoft 365 email.
- The server never gets the Neon connection string. Neon is only read, from your Mac.
- Do not run `pnpm seed` against the new production. Its content comes from the copy; seeding deletes and recreates the seeded tenants.

### Time and cost

| Phase | Your time |
|---|---|
| 1–4 Accounts, server, Coolify, R2 | about 2 hours |
| 5–8 Database, media, apps, checks (rehearsal) | about 2 hours, mostly waiting on builds |
| 9 Cutover | about 45 minutes, at a quiet hour |
| 10 Clean-up | 30 minutes, a week later |

Monthly cost afterwards: server about €7–8, server backups about €1.50, R2 and Coolify free. Roughly **€9–10 a month**.

---

## Phase 1. Accounts and secrets

- [ ] **1.1 Hetzner Cloud account**: sign up at hetzner.com/cloud, add a payment method. New accounts can take a few hours to be verified.
- [ ] **1.2 Cloudflare account**: sign up (free). In the dashboard open R2 and activate it. R2 asks for a card even on the free tier; nothing is charged under 10 GB.
- [ ] **1.3 Check you can sign in to**: GoDaddy (DNS for lamaison-re.com), Vercel (both projects), Neon, GitHub (`helnabawy/clean_architecture_first`).
- [ ] **1.4 Collect the secrets** into a password manager, not a file in the repo:

| Secret | Where to get it | Used in |
|---|---|---|
| `PAYLOAD_SECRET` (production) | `apps/cms/.env.prod-backup.local`, or Vercel CMS project → Settings → Environment Variables | Coolify, CMS app. Must be the existing value: stored API keys depend on it |
| `CMS_API_KEY` (production) | `apps/landing/.env.prod-backup.local` | Coolify, landing app. Keeps working because database and `PAYLOAD_SECRET` are the same |
| `ANTHROPIC_API_KEY`, `CHAT_SECRET`, `GOOGLE_PLACES_API_KEY` | Vercel landing project → Settings → Environment Variables (not in the backup files) | Coolify, landing app. Without them the chat assistant and Google reviews stay off |
| Neon **direct** connection string | Neon console → Connect → turn off "Connection pooling" (the host has no `-pooler`) | Your terminal only, for the dump |
| `BLOB_READ_WRITE_TOKEN` (production) | `apps/cms/.env.prod-backup.local` | Your terminal only, for the media copy |
| `PREVIEW_SECRET`, `REVALIDATE_SECRET` | Generate new ones: `openssl rand -hex 32`, twice | Coolify, both apps, same pair in each. New values mean the new CMS can never clear the old site's cache |

## Phase 2. Server (Hetzner)

- [ ] **2.1 SSH key**: if `~/.ssh/id_ed25519.pub` does not exist, run `ssh-keygen -t ed25519`. Add the public key in Hetzner → Security → SSH Keys.
- [ ] **2.2 Create the server**: shared vCPU plan with **4 vCPU / 8 GB RAM / 80 GB disk** (named CX32 or CX33 depending on the generation on offer), image **Ubuntu 24.04**, location Falkenstein, Nuremberg or Helsinki, your SSH key, **Backups** enabled.
- [ ] **2.3 Firewall** (Hetzner → Firewalls → create, apply to the server): inbound TCP 22, 80, 443 from anywhere; TCP 8000 **from your own IP only** (the Coolify panel, closed again in 3.3).
- [ ] **2.4 First login**: `ssh root@<server-ip>`, then `apt update && apt upgrade -y`. Note the server IP; it is used in every later phase.

Done when: `ssh root@<server-ip>` works without a password.

## Phase 3. Coolify (deploys, TLS, database hosting)

- [ ] **3.1 Install** on the server: `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash`. Takes a few minutes.
- [ ] **3.2 Create the admin account** at `http://<server-ip>:8000` straight away: the first visitor becomes the owner.
- [ ] **3.3 Give the panel a domain and close port 8000**: at GoDaddy add an A record `panel` → server IP. In Coolify → Settings set the instance domain to `https://panel.lamaison-re.com`. Once it opens over HTTPS, delete the port 8000 rule from the Hetzner firewall.
- [ ] **3.4 Connect GitHub**: Sources → add a GitHub App, install it on `helnabawy/clean_architecture_first` only.
- [ ] **3.5 One build at a time**: Servers → your server → set concurrent builds to 1. The CMS build needs about 3 GB of RAM.
- [ ] **3.6 Create a project** named `lamaison` with a `production` environment.

Menu names can differ slightly between Coolify versions.

Done when: `https://panel.lamaison-re.com` shows the Coolify dashboard with a padlock.

## Phase 4. Media storage (Cloudflare R2)

- [ ] **4.1 Create buckets** (R2 → Create bucket, location Automatic): `lamaison-media` and `lamaison-db-backups`. Leave public access **off**: the CMS serves every file itself, so CVs stay protected.
- [ ] **4.2 Create an API token**: R2 → Manage API tokens → Create. Permission **Object Read & Write**, limited to those two buckets. Save the **Access Key ID** and **Secret Access Key**; the secret is shown once.
- [ ] **4.3 Note the endpoint**: `https://<account-id>.r2.cloudflarestorage.com` (shown on the token page).

Done when: you hold four values: bucket name, endpoint, access key ID, secret access key.

## Phase 5. Database

### 5a. Create it on the server

- [ ] **5.1 New database**: Coolify → project → New resource → PostgreSQL, image **`postgres:18-alpine`** (Neon runs 18; a dump from 18 does not restore cleanly into an older version). Initial database name `platform_prod`. Do **not** make it publicly available.
- [ ] **5.2 Note the internal URL** Coolify shows (`postgres://USER:PASSWORD@<container-name>:5432/platform_prod`). This becomes the CMS's `DATABASE_URL`.
- [ ] **5.3 Backups**: in Coolify add an S3 storage (the R2 endpoint, bucket `lamaison-db-backups`, the token from 4.2), then on the database enable a daily scheduled backup to it.

### 5b. Copy production into it

Run on your Mac, with Docker Desktop started.

- [ ] **5.4 Open a tunnel** to the server's database, in its own terminal tab (leave it open):
  ```sh
  ssh root@<server-ip> "docker ps --format '{{.Names}}  {{.Image}}' | grep postgres"   # find the container name
  ssh -L 15432:$(ssh root@<server-ip> "docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}' <container-name>" | cut -d' ' -f1):5432 root@<server-ip>
  ```
- [ ] **5.5 Dump Neon** (read-only; about 43 MB):
  ```sh
  mkdir -p ~/lamaison-migration && cd ~/lamaison-migration
  docker run --rm -v "$PWD:/dump" postgres:18-alpine \
    pg_dump --no-owner --no-acl -Fc '<neon direct url>' -f /dump/prod.dump
  ```
- [ ] **5.6 Restore** into the server:
  ```sh
  docker run --rm -v "$PWD:/dump" postgres:18-alpine \
    pg_restore --no-owner --no-acl --clean --if-exists \
    -d 'postgres://USER:PASSWORD@host.docker.internal:15432/platform_prod' /dump/prod.dump
  ```
  Warnings about Neon-only roles or extensions are harmless if the next check passes.
- [ ] **5.7 Prove it is identical** (row count and a content fingerprint for every table):
  ```sh
  cd <repo>/platform/apps/cms
  PG_VERSION=18 scripts/compare-db.sh '<neon direct url>' 'postgres://USER:PASSWORD@localhost:15432/platform_prod'
  ```

Done when: it ends with `Every table matches: same rows, same contents.` Anything printed in capitals means restore again. Run this **before** the CMS first starts (Phase 7): starting it applies two pending migrations and changes fingerprints.

`prod.dump` holds customer data. Keep it outside the repo and delete it after Phase 10.

## Phase 6. Media

Run on your Mac from `platform/apps/cms`.

- [ ] **6.1 Dry run**, to see what will be copied (expect about 5,493 files, 494 MB):
  ```sh
  BLOB_READ_WRITE_TOKEN='<prod blob token>' S3_BUCKET=lamaison-media \
  S3_ENDPOINT='https://<account-id>.r2.cloudflarestorage.com' \
  S3_ACCESS_KEY_ID='…' S3_SECRET_ACCESS_KEY='…' \
  pnpm exec tsx scripts/copy-blob-to-s3.ts --dry-run
  ```
- [ ] **6.2 Copy**: the same command without `--dry-run`. File names are kept, so the media rows in the database resolve unchanged. It can be stopped and re-run; files already copied are skipped.
- [ ] **6.3 Prove it is complete**: run the dry run again.

Done when: the dry run ends with `Would copy 0 files`, and the R2 dashboard shows about 5,493 objects in `lamaison-media`.

## Phase 7. Applications

### 7a. CMS

- [ ] **7.1 DNS**: at GoDaddy add an A record `cms` → server IP.
- [ ] **7.2 New application** in Coolify from the GitHub App: repository `clean_architecture_first`, branch **`feat/self-host-vps`**, Build Pack **Dockerfile**, Base Directory `/platform`, Dockerfile location `/apps/cms/Dockerfile`, port `3000`, domain `https://cms.lamaison-re.com`.
- [ ] **7.3 Environment variables**: paste [`apps/cms/.env.deploy.example`](apps/cms/.env.deploy.example) into the Developer view and fill in:

  | Variable | Value |
  |---|---|
  | `APP_ENV` | `production` |
  | `DATABASE_URL` | the internal URL from 5.2 |
  | `PAYLOAD_SECRET` | the existing production value (1.4) |
  | `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from Phase 4 |
  | `LANDING_URL` | `https://new.lamaison-re.com` for now; changed in Phase 9 |
  | `PREVIEW_SECRET`, `REVALIDATE_SECRET` | the new pair (1.4) |
  | `JOBS_AUTORUN` | `true` |

- [ ] **7.4 Deploy**. The first build takes about 10 minutes. On start the container applies the two migrations production has not had yet (`campaign_pages`, `campaign_slider`), then serves.

Done when: `https://cms.lamaison-re.com/admin` loads with a padlock and you can sign in with your existing admin account. If the container will not start, its log names any missing variable.

### 7b. Public site

- [ ] **7.5 DNS**: at GoDaddy add an A record `new` → server IP.
- [ ] **7.6 Let the site answer on the test name**: the site picks the tenant from the hostname. In the **new** admin open Tenants → La Maison Real Estate → Domains and add `new.lamaison-re.com`.
- [ ] **7.7 New application** in Coolify: same repository and branch, Dockerfile location `/apps/landing/Dockerfile`, port `3001`, domain `https://new.lamaison-re.com`.
- [ ] **7.8 Environment variables**: paste [`apps/landing/.env.deploy.example`](apps/landing/.env.deploy.example) and fill in. Tick the first three as **build variables**.

  | Variable | Build + runtime? | Value |
  |---|---|---|
  | `APP_ENV` | yes | **`staging`** during the rehearsal, so the test hostname is not indexed by Google; changed in Phase 9 |
  | `CMS_URL` | yes | `https://cms.lamaison-re.com` |
  | `CMS_API_KEY` | yes | the existing production value (1.4) |
  | `PREVIEW_SECRET`, `REVALIDATE_SECRET` | runtime | same pair as the CMS |
  | `ANTHROPIC_API_KEY`, `CHAT_SECRET`, `GOOGLE_PLACES_API_KEY` | runtime | from Vercel (1.4), if set there |

- [ ] **7.9 Deploy**. About 5 minutes.

Done when: `https://new.lamaison-re.com` shows the site, in English and at `/ar`, with images.

## Phase 8. Verification: is it the same site?

| Category | Check | Passes when |
|---|---|---|
| Data | `compare-db.sh … --counts-only` (the CMS has started, so counts only) | `Every row count matches.` |
| Media files | `copy-blob-to-s3.ts --dry-run` | `Would copy 0 files` |
| Pages and images | `node scripts/compare-sites.mjs https://lamaison-re.com https://new.lamaison-re.com` (all 394 pages in both languages, then every image through site → CMS → R2) | `All N pages match, and all N images load.` |
| Admin content | In the new admin, compare list totals with the old admin: Projects 168, Developers 74, Areas 31, Posts 12, Pages 8, Media 1,077. Open two or three projects, Yas Riva Reserve among them | Totals and fields agree |
| Uploads | Upload an image in the new admin | It appears in the R2 bucket and renders |
| Publishing | Edit and publish a page in the new admin | The change shows on `new.lamaison-re.com` within seconds |
| Forms | Submit the lead form and a chat message on the new site | The lead appears in the new admin; the chat answers |
| Health | `ssh root@<server-ip> docker ps` | Both app containers show `(healthy)` |
| Backups | Trigger the database backup once in Coolify | A file appears in `lamaison-db-backups` |

- [ ] **8.1** Every row above passes. Test leads, uploads and edits made here live only in the copy; Phase 9 replaces them.

Phases 5b to 8 can be repeated as often as you like. Nothing so far affects the live site.

## Phase 9. Cutover (about 45 minutes, at a quiet hour)

The day before:

- [ ] **9.0** At GoDaddy lower the TTL of the `@` A record to 600 seconds. Tell the editors the time, and that the admin moves to `https://cms.lamaison-re.com/admin`.

On the day, in order:

- [ ] **9.1 Freeze**: editors stop using the old admin (`lamaison-admin.vercel.app`). Anything saved there after 9.2 is not carried over.
- [ ] **9.2 Final database copy**: stop the CMS app in Coolify, repeat 5.5 to 5.7 (dump, restore, `compare-db.sh` until every table matches), start the CMS.
- [ ] **9.3 Final media copy**: repeat 6.2 and 6.3 (only files added since the rehearsal are copied).
- [ ] **9.4 Final site check**: re-add `new.lamaison-re.com` to the tenant's Domains (the restore replaced the list), then run `compare-sites.mjs` again. Do not continue until all pages match.
- [ ] **9.5 Make the site production**: in the landing app set `APP_ENV=production`, add the domain `https://lamaison-re.com`, redeploy (5 minutes). In the CMS app set `LANDING_URL=https://lamaison-re.com` and restart.
- [ ] **9.6 Switch DNS**: at GoDaddy change the `@` A record from `216.198.79.1` (Vercel) to the server IP. Wait until `dig +short lamaison-re.com @8.8.8.8` prints the server IP (up to 10 minutes). The server can only get the certificate for the domain once this record points at it, so early visitors may see a certificate warning for a few minutes. If the padlock has not appeared a couple of minutes after the record resolves, restart the proxy in Coolify (Servers → Proxy → Restart), which makes it request the certificate again.
- [ ] **9.7 Verify on the real domain**: `https://lamaison-re.com` and `/ar` load with a padlock; `curl -sI https://lamaison-re.com | grep -i x-robots` prints nothing (the site is indexable); submit one test lead; publish one edit and see it appear.
- [ ] **9.8 Check email**: send a message to a company address and get a reply. MX and TXT were not touched, so this should simply work.

**Rollback** (any time in the first week): set the `@` A record back to `216.198.79.1`. Vercel and Neon were left as they were, so the old site is back within 10 minutes. First export any leads received on the new server from the new admin, because they exist only there.

## Phase 10. After cutover

Same day:

- [ ] **10.1** In each Vercel project: Settings → Git → Disconnect. This must happen **before** 10.2.
- [ ] **10.2** Merge `feat/self-host-vps` into `main`, then switch both Coolify apps to branch `main` and turn on automatic deploys.
- [ ] **10.3** Remove the test hostname: delete `new.lamaison-re.com` from the tenant's Domains, from the landing app's domains in Coolify, and the `new` record at GoDaddy.

A week later, once nothing has needed a rollback:

- [ ] **10.4** Delete the two Vercel projects, the Vercel Blob store and the Neon project.
- [ ] **10.5** Delete `~/lamaison-migration/prod.dump` and the two `.env.prod-backup.local` files.
- [ ] **10.6** Restore one database backup from R2 into a scratch database, to prove the backups work.

Optional follow-ups:

- **`www.lamaison-re.com`** returns 404 today, on Vercel too. To fix it, add `https://www.lamaison-re.com` to the landing app in Coolify with the redirect-to-non-www option.
- **Yas Riva Reserve campaign page**: the two campaign migrations reach production in 7.4. The launch seed (`pnpm seed:yas-riva-reserve` with `YRR_PUBLISH=yes`) can then run against the new database, and with R2 the full 1.3 GB image kit fits.
- **Staging**: a second database, bucket and pair of apps on the `develop` branch; see [DEPLOY.md](DEPLOY.md).
- **Monthly**: `apt update && apt upgrade -y` on the server.
