const DEPLOY_REQUIRED = ['CMS_URL', 'CMS_API_KEY', 'PREVIEW_SECRET', 'REVALIDATE_SECRET'] as const

/**
 * A deployed site with a variable missing half-works: pages 404 without the CMS key, and
 * publishes never show without the revalidate secret. Fail instead, naming what is missing: every
 * request then returns 500, so the container health check stays red and the previous release keeps serving.
 * Local dev (no APP_ENV) and the build itself, which only has the build-time variables, are exempt.
 */
export function register() {
  const env = process.env.APP_ENV
  if ((env !== 'staging' && env !== 'production') || process.env.NEXT_PHASE === 'phase-production-build') return
  const missing = DEPLOY_REQUIRED.filter((name) => !process.env[name])
  if (missing.length) throw new Error(`APP_ENV=${env} but these variables are not set: ${missing.join(', ')} (see apps/landing/.env.deploy.example)`)
}
