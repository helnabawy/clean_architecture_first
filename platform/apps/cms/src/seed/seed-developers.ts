/**
 * Brings La Maison's developers in line with DEVELOPERS (lamaison.ts) without
 * touching anything else, so it is safe on a live database.
 *
 * A developer is matched by slug, or by name the way the abu-dhabi.realestate
 * import matches them ("Modon" is "Modon Properties"), so one the import already
 * created keeps its slug and URL. Missing developers are created and published.
 * Existing ones only get the fields that are still empty: whatever an editor has
 * written in the admin stays. A developer without a logo gets the one in
 * DEVELOPER_LOGOS, uploaded to this database's media (the Blob store remotely).
 *
 * A remote database must be named on purpose: SEED_TARGET=staging, or
 * SEED_TARGET=production with SEED_CONFIRM_PRODUCTION=yes. SEED_DRY_RUN=yes
 * prints what would change without writing.
 *
 * Run with `pnpm seed:developers`.
 */
import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '@payload-config'
import { isLocalDatabase } from '@/lib/env'
import { DEVELOPER_LOGOS, DEVELOPERS, type DeveloperSeed } from './lamaison'

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')
const MIME: Record<string, string> = { '.png': 'image/png', '.webp': 'image/webp' }

function assertTarget() {
  if (isLocalDatabase()) return 'local'
  const target = process.env.SEED_TARGET
  if (target === 'staging') return target
  if (target === 'production' && process.env.SEED_CONFIRM_PRODUCTION === 'yes') return target
  console.error('Refusing a remote database without SEED_TARGET=staging (or SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes).')
  process.exit(1)
}

/** Same stripped form as the import, so "ALAIN" and "Al Ain Properties" are one developer. */
const devKey = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(properties|property|development|developments|developer|developers|holding|holdings|group|company|co|real estate|llc|pjsc)\b/g, '')
    .replace(/[^a-z0-9]/g, '')

const DEV_ALIASES: Record<string, string> = { nineyards: 'nine-yards', '9yards': 'nine-yards', nordlifestyle: 'nord-development' }

const leaf = (text: string) => ({ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 })
const rich = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map((p) => ({ type: 'paragraph', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, textFormat: 0, children: [leaf(p)] })),
  },
})

const empty = (v: unknown) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)

/** The seed's fields as stored on a developer. */
function fields(d: DeveloperSeed) {
  return {
    summary: d.summary,
    website: d.website,
    founded: d.founded,
    headquarters: d.headquarters,
    about: d.about ? rich(d.about) : undefined,
    facts: d.facts,
    faqs: d.faqs,
  }
}

const target = assertTarget()
const dryRun = process.env.SEED_DRY_RUN === 'yes'
const payload = await getPayload({ config })
// Locally there is no landing app to tell; remotely each save refreshes the live site.
const context = { disableRevalidate: target === 'local' }

const tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, limit: 1, depth: 0 })).docs[0]
if (!tenant) {
  console.error('No lamaison tenant found. Run `pnpm seed` first.')
  process.exit(1)
}
const t = tenant.id

const existing = (await payload.find({ collection: 'developers', where: { tenant: { equals: t } }, limit: 0, depth: 0, draft: true, locale: 'en' })).docs
const bySlug = new Map(existing.map((d) => [d.slug!, d]))
const byKey = new Map(existing.map((d) => [devKey(d.name), d]))

/** Uploads the developer's seed logo, if it has one. */
async function uploadLogo(d: DeveloperSeed) {
  const file = DEVELOPER_LOGOS[d.slug]
  if (!file) return undefined
  const data = await readFile(path.join(ASSETS, file))
  const doc = await payload.create({
    collection: 'media',
    context,
    data: { alt: `${d.name} logo`, tenant: t },
    file: { data, mimetype: MIME[path.extname(file)] ?? 'application/octet-stream', name: path.basename(file), size: data.length },
  })
  return doc.id
}

payload.logger.info(`Developers → ${target}${dryRun ? ' (dry run)' : ''}: ${DEVELOPERS.length} in the seed, ${existing.length} in the database`)
const tally = { created: 0, filled: 0, unchanged: 0 }

for (const d of DEVELOPERS) {
  const key = devKey(d.name)
  const hit = bySlug.get(d.slug) ?? byKey.get(key) ?? (DEV_ALIASES[key] ? bySlug.get(DEV_ALIASES[key]!) : undefined)

  if (!hit) {
    console.log(`create  ${d.slug}${DEVELOPER_LOGOS[d.slug] ? ' (with logo)' : ''}`)
    tally.created++
    if (!dryRun)
      await payload.create({
        collection: 'developers',
        locale: 'en',
        context,
        data: { tenant: t, _status: 'published', name: d.name, slug: d.slug, partner: d.partner, logo: await uploadLogo(d), ...fields(d) },
      })
    continue
  }

  const current = hit as unknown as Record<string, unknown>
  const patch: Record<string, unknown> = Object.fromEntries(Object.entries(fields(d)).filter(([k, v]) => v !== undefined && empty(current[k])))
  const needsLogo = empty(current.logo) && Boolean(DEVELOPER_LOGOS[d.slug])
  if (!Object.keys(patch).length && !needsLogo) {
    tally.unchanged++
    continue
  }
  console.log(`fill    ${hit.slug}${hit.slug !== d.slug ? ` (seed: ${d.slug})` : ''}: ${[...Object.keys(patch), ...(needsLogo ? ['logo'] : [])].join(', ')}`)
  tally.filled++
  if (dryRun) continue
  if (needsLogo) patch.logo = await uploadLogo(d)
  // A draft-only developer stays a draft; editing it must not publish it.
  await payload.update({ collection: 'developers', id: hit.id, locale: 'en', context, data: { ...patch, _status: hit._status ?? 'published' } })
}

payload.logger.info(`Done: ${tally.created} created, ${tally.filled} filled in, ${tally.unchanged} already complete`)
process.exit(0)
