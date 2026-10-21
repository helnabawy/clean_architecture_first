/**
 * Runs before `payload migrate` in CI. A schema push (dev mode) leaves a
 * `batch = -1` row in payload_migrations, and while it exists `payload migrate`
 * stops at an interactive y/N prompt — which a build has no way to answer, so
 * the deploy hangs until it times out. Deployed databases change only through
 * committed migrations, so the marker is dropped there and migrate proceeds.
 * Locally the prompt is a real warning about a pushed schema, so it stays.
 */
import { getPayload } from 'payload'
import { sql } from '@payloadcms/db-postgres'

import config from '@payload-config'
import { appEnv } from '@/lib/env'

async function clearDevPush() {
  if (appEnv === 'local') return
  const payload = await getPayload({ config })
  const db = payload.db.drizzle
  const { rows } = await db.execute(sql`select to_regclass('payload_migrations') as t`)
  if (!rows[0]?.t) return
  const { rows: cleared } = await db.execute(sql`delete from payload_migrations where batch = -1 returning id`)
  if (cleared.length) {
    payload.logger.warn(`Removed ${cleared.length} dev-mode push marker(s) from payload_migrations (${appEnv}).`)
  }
}

await clearDevPush()
process.exit(0)
