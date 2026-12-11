export type AppEnv = 'local' | 'staging' | 'production'

/** Which deployment this is: set by `APP_ENV` on each server (falls back to `VERCEL_ENV` for legacy Vercel deployments). */
export const appEnv: AppEnv = (() => {
  const explicit = process.env.APP_ENV
  if (explicit === 'local' || explicit === 'staging' || explicit === 'production') return explicit
  if (process.env.VERCEL_ENV === 'production') return 'production'
  if (process.env.VERCEL_ENV === 'preview') return 'staging'
  return 'local'
})()

export function isLocalDatabase(url = process.env.DATABASE_URL ?? '') {
  try {
    return ['localhost', '127.0.0.1'].includes(new URL(url || 'postgres://localhost').hostname)
  } catch {
    return false
  }
}

/**
 * Stops a laptop from silently running against a deployed database (staging or production).
 * Seeding or migrating a remote branch on purpose needs `ALLOW_REMOTE_DB=true`.
 */
export function assertSafeDatabase() {
  if (appEnv !== 'local' || isLocalDatabase() || process.env.ALLOW_REMOTE_DB === 'true') return
  const host = new URL(process.env.DATABASE_URL ?? '').hostname
  throw new Error(
    `Local environment is pointed at a remote database (${host}). ` +
      'Use the Docker database (`pnpm db:up`, see .env.example), or set ALLOW_REMOTE_DB=true if this is intentional.',
  )
}

const DEPLOY_REQUIRED = [
  'DATABASE_URL',
  'PAYLOAD_SECRET',
  'S3_BUCKET',
  'S3_ENDPOINT',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
  'LANDING_URL',
  'PREVIEW_SECRET',
  'REVALIDATE_SECRET',
] as const

/**
 * A deployed CMS with a variable missing half-works: without the bucket, uploads land on the
 * container's disk and vanish on the next deploy; without the landing vars, publishes never
 * reach the site. Refuse to start instead, naming what is missing.
 */
export function assertDeployEnv() {
  // The image build only compiles and may see no variables at all.
  if (appEnv === 'local' || process.env.NEXT_PHASE === 'phase-production-build') return
  const missing = DEPLOY_REQUIRED.filter((name) => !process.env[name])
  if (missing.length) throw new Error(`APP_ENV=${appEnv} but these variables are not set: ${missing.join(', ')} (see apps/cms/.env.deploy.example)`)
}
