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
