#!/usr/bin/env bash
# Checks that a restored database holds exactly what the source holds: for every table,
# the row count and a fingerprint of the contents. Read-only on both sides.
#
#   scripts/compare-db.sh '<source url>' '<target url>' [--counts-only]
#
# Run it right after pg_restore, before the CMS starts on the target: starting the CMS applies
# pending migrations and writes sessions, which changes fingerprints. Once the CMS has run,
# use --counts-only. Bookkeeping tables (payload_*, users_sessions) never fail the check.
#
# Uses psql when installed, otherwise the postgres Docker image (PG_VERSION, default 18);
# in Docker, localhost in a URL is rewritten to reach this machine (e.g. an SSH tunnel).
set -euo pipefail

if [ $# -lt 2 ]; then
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
  exit 2
fi
SOURCE=$1
TARGET=$2
COUNTS_ONLY=${3:-}

QUERY="select c.relname, (xpath('/row/n/text()', x))[1]::text, (xpath('/row/h/text()', x))[1]::text
from pg_class c join pg_namespace ns on ns.oid = c.relnamespace,
lateral query_to_xml(format('select count(*) as n, md5(coalesce(string_agg(md5(t::text), '''' order by md5(t::text)), '''')) as h from %I.%I t', ns.nspname, c.relname), false, true, '') x
where ns.nspname = 'public' and c.relkind = 'r' order by 1"

snapshot() {
  if command -v psql >/dev/null 2>&1; then
    PGOPTIONS='-c timezone=UTC' psql "$1" -X -At -F ' ' -v ON_ERROR_STOP=1 -c "$QUERY"
  else
    local url
    url=$(printf '%s' "$1" | sed -E 's#@(localhost|127\.0\.0\.1)([:/])#@host.docker.internal\2#')
    docker run --rm -e PGOPTIONS='-c timezone=UTC' "postgres:${PG_VERSION:-18}-alpine" psql "$url" -X -At -F ' ' -v ON_ERROR_STOP=1 -c "$QUERY"
  fi
}

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
echo "Reading source…" >&2
snapshot "$SOURCE" > "$tmp/source"
echo "Reading target…" >&2
snapshot "$TARGET" > "$tmp/target"

awk -v counts_only="$COUNTS_ONLY" '
  FNR == NR { rows[$1] = $2; hash[$1] = $3; seen[$1] = 1; next }
  {
    target[$1] = 1
    bookkeeping = ($1 ~ /^payload_/ || $1 == "users_sessions")
    if (!($1 in seen)) { status = bookkeeping ? "new on target (ok)" : "ONLY ON TARGET"; src = "-" }
    else {
      src = rows[$1]
      if (rows[$1] != $2) status = bookkeeping ? "rows differ (bookkeeping, ok)" : "ROW COUNT DIFFERS"
      else if (hash[$1] != $3 && counts_only != "--counts-only") status = bookkeeping ? "contents differ (bookkeeping, ok)" : "CONTENTS DIFFER"
      else status = "same"
    }
    if (status ~ /^[A-Z]/) bad++
    total++; sum += $2
    if (status != "same" && !header++) printf "%-48s %10s %10s\n", "table", "source", "target"
    if (status != "same") printf "%-48s %10s %10s  %s\n", $1, src, $2, status
  }
  END {
    for (t in seen) if (!(t in target)) { if (!header++) printf "%-48s %10s %10s\n", "table", "source", "target"; printf "%-48s %10s %10s  %s\n", t, rows[t], "-", "MISSING ON TARGET"; bad++ }
    printf "\n%d tables, %d rows on target. ", total, sum
    if (bad) { printf "%d table(s) do NOT match.\n", bad; exit 1 }
    print (counts_only == "--counts-only" ? "Every row count matches." : "Every table matches: same rows, same contents.")
  }
' "$tmp/source" "$tmp/target"
