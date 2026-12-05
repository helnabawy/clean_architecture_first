#!/usr/bin/env bash
# Runs the two production Docker images on this machine, with the content of the local dev site.
#
#   pnpm docker:up      build both images, prepare data, start → http://localhost:3001 and http://localhost:3000/admin
#   pnpm docker:start   start the images already built, with the data already copied (no rebuild)
#   pnpm docker:down    stop the two containers (Postgres and S3 keep running for `pnpm dev`)
#   pnpm docker:logs    follow both containers' logs
#
# What `up` does, the same way the server will: creates an empty database `platform_docker`,
# builds its schema from the committed migrations, copies the dev database's rows into it,
# copies apps/cms/media into the local S3 bucket, then starts the CMS and the landing site.
# The dev database and apps/cms/media are only read.
set -euo pipefail
cd "$(dirname "$0")/.."

compose() { docker compose --env-file apps/landing/.env.local --profile selfhost "$@"; }
psql_dev() { docker compose exec -T postgres psql -U postgres -v ON_ERROR_STOP=1 "$@"; }

case "${1:-}" in
  down)
    compose rm -sf landing cms
    exit 0
    ;;
  start)
    compose up -d cms landing
    exit 0
    ;;
  logs)
    compose logs -f cms landing
    exit 0
    ;;
  up) ;;
  *)
    sed -n '2,7p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
    ;;
esac

for f in apps/cms/.env apps/landing/.env.local; do
  [ -f "$f" ] || { echo "Missing $f. Run the local setup first (cp apps/cms/.env.example apps/cms/.env, pnpm db:up, pnpm seed)."; exit 1; }
done
for port in "${CMS_PORT:-3000}" "${LANDING_PORT:-3001}"; do
  # Our own containers from a previous run are replaced below; anything else must free the port first.
  other=$(docker ps --format '{{.Names}} {{.Ports}}' | grep -E ":$port->" | grep -vE '^platform-(cms|landing)-' | cut -d' ' -f1 || true)
  if [ -n "$other" ]; then
    echo "Port $port is used by the Docker container \"$other\". Stop it first (docker stop $other): the site needs ports 3000 and 3001."
    exit 1
  fi
  if lsof -iTCP:"$port" -sTCP:LISTEN -n -P 2>/dev/null | tail -n +2 | grep -qv '^com\.docke'; then
    echo "Port $port is in use. Stop \`pnpm dev\` first: the site needs ports 3000 and 3001."
    exit 1
  fi
done

echo "▸ Starting Postgres and S3"
docker compose up -d postgres s3
until docker compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done

echo "▸ Building the images (several minutes the first time)"
compose rm -sf landing cms >/dev/null 2>&1 || true
compose build cms landing

echo "▸ Creating database platform_docker from the committed migrations"
psql_dev -q -c "drop database if exists platform_docker with (force)" -c "create database platform_docker"
compose run --rm --no-deps -T cms pnpm migrate

echo "▸ Copying the dev database's rows into it"
docker compose exec -T postgres sh -c "pg_dump -U postgres --data-only --disable-triggers --exclude-table-data=payload_migrations -Fc platform 2>/dev/null | pg_restore -U postgres --data-only --disable-triggers --exit-on-error -d platform_docker"

echo "▸ Copying apps/cms/media into the S3 bucket cms-local"
s3=http://localhost:8333/cms-local
until curl -s -o /dev/null -X PUT "$s3"; do sleep 1; done
count=0
for file in apps/cms/media/*; do
  [ -f "$file" ] || continue
  name=$(basename "$file")
  size=$(curl -s -o /dev/null -I -w '%{header_json}' "$s3/$name" | sed -n 's/.*"content-length":\["\([0-9]*\)"\].*/\1/p')
  [ "$size" = "$(wc -c < "$file" | tr -d ' ')" ] && continue
  curl -sf -o /dev/null -T "$file" -H "Content-Type: $(file --mime-type -b "$file")" "$s3/$name"
  count=$((count + 1))
done
echo "  $count file(s) uploaded"

echo "▸ Starting the CMS and the landing site"
compose up -d cms landing

cat <<'DONE'

Running:
  Site    http://localhost:3001      (Arabic: http://localhost:3001/ar)
  Admin   http://localhost:3000/admin   (same login as local dev)

Logs: pnpm docker:logs    Stop: pnpm docker:down    Start again without rebuilding: pnpm docker:start
The builds leave several GB of Docker build cache; free it with: docker builder prune
DONE
