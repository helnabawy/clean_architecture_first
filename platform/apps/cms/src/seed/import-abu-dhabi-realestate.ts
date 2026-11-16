/**
 * Adds the off-plan projects listed on abu-dhabi.realestate (scraped 2026-10-24)
 * to the La Maison tenant. Only the facts are kept; summaries, descriptions and
 * FAQs are written fresh from them (abu-dhabi-copy.ts). Locally, the photos saved
 * from each page become cover and gallery; remote databases never get them.
 * A project without photos gets one shared placeholder cover.
 * Missing areas and developers are created.
 *
 * Additive and re-runnable: locally, projects are matched by slug and updated in
 * place; the hand-curated seed projects (see lamaison.ts) are never touched.
 * `pnpm seed` wipes the tenant, so run this again after it.
 *
 * A remote database (IMPORT_TARGET=staging, or IMPORT_TARGET=production with
 * IMPORT_CONFIRM_PRODUCTION=yes) only gets the publishable projects, and only
 * new ones: an existing slug there is left alone. Slugs listed in
 * data/abu-dhabi-realestate-extra.json are allowed through as well. Add IMPORT_PHOTOS=yes to upload
 * the saved photos as well; projects still on the placeholder cover then get them.
 *
 * Run with `pnpm import:abu-dhabi`.
 */
import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { isLocalDatabase } from '@/lib/env'
import { description, faqs, planLabel, summary, unitName, type ProjectFacts } from './abu-dhabi-copy'
import { DEVELOPERS, PROJECTS } from './lamaison'

const ctx = { disableRevalidate: true }
const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'abu-dhabi-realestate.json')
/** Hand-picked slugs that may go to a remote site even though `publishable` would skip them (completed buildings). */
const EXTRA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'abu-dhabi-realestate-extra.json')
/** Publishing and ready/off-plan status are judged against the day the import runs. */
const TODAY = new Date()
const PLACEHOLDER = 'project-placeholder.png'
/** Photos saved from each project page, resized to 1600px WebP; not committed (see .gitignore). */
const IMAGES = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'abu-dhabi-realestate-images')

/** One project as extracted from its page; short keys keep the file small. */
type Scraped = {
  id: number
  t: string
  src: string
  area: [string, string]
  dev: string | null
  price: number | null
  hand: string | null
  permit: string | null
  types: string[]
  beds: [number, number] | null
  size: [number, number] | null
  sum: string | null
  h: string | null
  desc: string[]
  /** [name, bedrooms, size sq ft, price AED] */
  units: [string, number | null, number | null, number | null][]
  /** [percent, label] */
  pay: [number, string][]
  amen: string[]
  /** [place, minutes, mode] */
  near: [string, number, 'drive' | 'walk'][]
  faq: [string, string][]
  cover: string | null
}

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Developer names vary across the site ("ALDAR", "Aldar Properties"), so compare a stripped form. */
const devKey = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(properties|property|development|developments|developer|developers|holding|holdings|group|company|co|real estate|llc|pjsc)\b/g, '')
    .replace(/[^a-z0-9]/g, '')

const DEV_ALIASES: Record<string, string> = { nineyards: 'nine-yards', '9yards': 'nine-yards', nordlifestyle: 'nord-development' }

const NAME = `([A-Z][\\w&.'()-]*(?: [A-Z0-9&(][\\w&.'()-]*)*)`
/** How older summaries name the developer, most explicit first. */
const SUMMARY_PATTERNS = [
  new RegExp(`from developer ${NAME}`, 'i'),
  new RegExp(`[Dd]evelopers? ${NAME}`),
  new RegExp(`^${NAME} (?:presents|offers)`),
  new RegExp(`The ${NAME} developer`),
  new RegExp(`\\bby ${NAME}`),
  new RegExp(`\\bfrom ${NAME} on `),
]
/** How FAQ answers name it ("The project is developed by …", "Esnad Management is the developer …"). */
const FAQ_PATTERNS = [
  new RegExp(`(?:developed|owned) by ${NAME}`),
  new RegExp(`developer (?:of [^,.]+? |behind [^,.]+? )?is ${NAME}`),
  new RegExp(`^${NAME},? (?:is|are) the developer`),
]

/**
 * The developer comes from headings like "… by Aldar in Al Ghadeer" or
 * "… from IMKANon Al Reem Island,Abu Dhabi", so drop the location and taglines.
 * Older pages only name it in the summary ("Developer Aldar Properties offers …").
 * A title with "by" in it ("Canal by M") makes the heading unreliable.
 */
function developerName(p: Scraped): string | null {
  const clean = (s: string) => {
    const name = s
      .replace(/(?:\s+|(?<=[A-Z]{2}))(?:in|on|at)\s+[A-Z].*$/, '')
      .replace(/\s*[,–—:].*$/, '')
      .replace(/\.\s.*$/, '')
      .replace(/\s+and\s+.*$/, '')
      .replace(/\s+(?:L\.?L\.?C\.?|PJSC)\.?$/i, '')
      .replace(/\s*\([^)]*\)$/, '')
      .replace(/\.$/, '')
      .replace(/^(?:Developer|renowned developer|top developer)\s+/i, '')
      .trim()
    return name && !/^(?:a |the )?private developer$|^the$/i.test(name) ? name : null
  }
  const first = (texts: (string | null | undefined)[], patterns: RegExp[]) => {
    for (const re of patterns)
      for (const text of texts) {
        const m = text?.match(re)
        const name = m && clean(m[1]!)
        if (name && name !== p.t) return name
      }
    return null
  }
  const fromText = () =>
    first(
      p.faq.filter(([q]) => /develop/i.test(q)).map(([, a]) => a),
      FAQ_PATTERNS,
    ) ?? first([p.sum], SUMMARY_PATTERNS)
  const fromHeading = p.dev ? clean(p.dev) : null
  return / by /i.test(p.t) ? (fromText() ?? fromHeading) : (fromHeading ?? fromText())
}

/** Some pages list several alternative plans in a row; keep the first run that totals 100%. */
function firstPlan(pay: [number, string][]) {
  let start = 0
  let sum = 0
  for (let i = 0; i < pay.length; i++) {
    sum += pay[i]![0]
    if (Math.abs(sum - 100) < 0.01) return pay.slice(start, i + 1)
    if (sum > 100) {
      start = i + 1
      sum = 0
    }
  }
  return []
}

const leaf = (text: string) => ({ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 })
const paragraph = (text: string) => ({ type: 'paragraph', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, textFormat: 0, children: [leaf(text)] })
const heading = (text: string) => ({ type: 'heading', tag: 'h3', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, children: [leaf(text)] })
const rich = (title: string | null, paras: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [...(title ? [heading(title)] : []), ...paras.map(paragraph)],
  },
})

const clip = (s: string, max: number) => (s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…')

/** "Q2 2030" → 2030-04-01, "2027" → 2027-01-01; anything else is unknown. */
function handoverDate(text: string | null): string | undefined {
  if (!text) return undefined
  const q = text.match(/Q([1-4])\s*(20\d\d)|(20\d\d)\s*Q([1-4])/i)
  if (q) {
    const quarter = Number(q[1] ?? q[4])
    const year = q[2] ?? q[3]
    return `${year}-${String((quarter - 1) * 3 + 1).padStart(2, '0')}-01`
  }
  const y = text.match(/\b(20\d\d)\b/)
  return y ? `${y[1]}-01-01` : undefined
}

function status(p: Scraped, handover: string | undefined): 'off-plan' | 'ready' {
  if (p.hand && /ready|complete/i.test(p.hand)) return 'ready'
  // Old-template pages (no handover, no write-up) are the site's completed towers.
  if (!p.hand && !p.desc.length) return 'ready'
  return handover && new Date(handover) < TODAY ? 'ready' : 'off-plan'
}

async function placeholderCover(payload: Payload, tenant: number) {
  // Storage may convert and number the upload (project-placeholder-8.webp), so match the stem; oldest wins.
  const found = await payload.find({
    collection: 'media',
    where: { tenant: { equals: tenant }, filename: { like: PLACEHOLDER.replace(/\.\w+$/, '') } },
    sort: 'id',
    limit: 1,
    depth: 0,
  })
  if (found.docs[0]) return found.docs[0].id
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3a4e"/><stop offset="1" stop-color="#0f2330"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#g)"/>
    <text x="800" y="470" font-family="Helvetica, Arial, sans-serif" font-size="48" fill="#ffffff" fill-opacity="0.55" text-anchor="middle" letter-spacing="6">IMAGES COMING SOON</text>
  </svg>`
  const data = await sharp(Buffer.from(svg)).png().toBuffer()
  const doc = await payload.create({
    collection: 'media',
    data: { alt: 'Project images coming soon', tenant },
    file: { data, mimetype: 'image/png', name: PLACEHOLDER, size: data.length },
    context: ctx,
  })
  return doc.id
}

/** One downloaded photo, as listed in images/<wp id>/sources.json. */
type Photo = { file: string; src: string }

/**
 * The page header and the gallery often show the same render under two upload
 * names ("x.webp" and "x-1.webp"), so compare the original file name without
 * WordPress's size, "-scaled" and "-1" suffixes.
 */
const photoKey = (src: string) =>
  path
    .basename(src)
    .replace(/\.\w+$/, '')
    .replace(/-\d+x\d+$/, '')
    .replace(/-scaled$/, '')
    .replace(/-\d$/, '')

async function photos(id: number): Promise<Photo[]> {
  try {
    const list = JSON.parse(await readFile(path.join(IMAGES, String(id), 'sources.json'), 'utf8')) as Photo[]
    const seen = new Set<string>()
    return list.filter((p) => !seen.has(photoKey(p.src)) && seen.add(photoKey(p.src)))
  } catch {
    return []
  }
}

/** Where the import writes. Remote targets must be named on purpose, like the seed. */
function importTarget(): 'local' | 'staging' | 'production' {
  if (isLocalDatabase()) return 'local'
  const target = process.env.IMPORT_TARGET
  if (target === 'staging') return 'staging'
  if (target === 'production' && process.env.IMPORT_CONFIRM_PRODUCTION === 'yes') return 'production'
  console.error('Refusing a remote database without IMPORT_TARGET=staging (or IMPORT_TARGET=production IMPORT_CONFIRM_PRODUCTION=yes).')
  process.exit(1)
}

/** Areas outside Abu Dhabi that the source site also lists. */
const OUTSIDE_ABU_DHABI = new Set(['al-marjan-island', 'dubailand'])

/**
 * What is worth putting on a public site: a current release (handover this year
 * or later, or not yet announced) with a write-up on the source page, in Abu
 * Dhabi, by a named developer. Older pages are resale buildings with almost no facts.
 */
function publishable(p: Scraped, developer: string | null) {
  if (!developer || !p.desc.length || OUTSIDE_ABU_DHABI.has(slugify(p.area[0]))) return false
  const year = Number(p.hand?.match(/20\d\d/)?.[0])
  return !year || year >= TODAY.getFullYear()
}

const UNIT_KIND: [RegExp, string][] = [
  [/penthouse/i, 'penthouse'],
  [/duplex/i, 'duplex'],
  [/townhouse|town house/i, 'townhouse'],
  [/villa|mansion/i, 'villa'],
  [/apartment|flat|studio|loft/i, 'apartment'],
]

function facts(p: Scraped, developer: string, ready: boolean): ProjectFacts {
  return {
    title: p.t,
    developer,
    area: p.area[0],
    types: p.types,
    beds: p.beds,
    size: p.size,
    price: p.price,
    handover: p.hand && /20\d\d/.test(p.hand) ? (p.hand.match(/Q[1-4]\s*20\d\d|20\d\d\s*Q[1-4]|20\d\d/)?.[0] ?? null) : null,
    ready,
    plan: firstPlan(p.pay),
    units: p.units.map(([name, beds, size, price]) => [beds, size, price, UNIT_KIND.find(([re]) => re.test(name))?.[1] ?? null]),
    amenities: p.amen,
    nearby: p.near,
  }
}

async function run() {
  const target = importTarget()
  const local = target === 'local'
  // Remote databases only get the saved photos when asked (IMPORT_PHOTOS=yes).
  const withPhotos = local || process.env.IMPORT_PHOTOS === 'yes'
  // Some older pages only carry a Russian summary, and the API lists a couple of
  // projects twice (once without an area). Keep one copy of each.
  const byTitle = new Map<string, Scraped>()
  for (const p of JSON.parse(await readFile(DATA, 'utf8')) as Scraped[]) {
    if (!p.area[0]) continue
    const q = p.sum && /[А-Яа-я]/.test(p.sum) ? { ...p, sum: null } : p
    const seen = byTitle.get(q.t)
    if (!seen || (!seen.sum && q.sum)) byTitle.set(q.t, q)
  }
  // The file is newest first and the site lists projects by last update, so write
  // oldest first: the source's most recent projects end up at the top here too.
  // A remote site only gets the publishable ones.
  const extra = new Set<string>(await readFile(EXTRA, 'utf8').then((s) => JSON.parse(s) as string[], () => []))
  const remoteOk = (p: Scraped) => publishable(p, developerName(p)) || (extra.has(slugify(p.t)) && developerName(p) !== null)
  const scraped = [...byTitle.values()].reverse().filter((p) => local || remoteOk(p))
  // IMPORT_DRY_RUN=yes lists what a remote import would publish, without connecting.
  if (process.env.IMPORT_DRY_RUN === 'yes') {
    const rows = [...byTitle.values()].filter(remoteOk)
    for (const p of rows) console.log(`${slugify(p.t).padEnd(48)} ${developerName(p)} · ${p.area[0]} · ${p.hand ?? 'TBA'}`)
    console.log(`${rows.length} publishable of ${byTitle.size}`)
    process.exit(0)
  }
  const payload = await getPayload({ config })
  payload.logger.info(`abu-dhabi.realestate import → ${target}: ${scraped.length} projects`)

  const tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, limit: 1 })).docs[0]
  if (!tenant) throw new Error('No lamaison tenant; run `pnpm seed` first.')
  const t = tenant.id
  const placeholder = await placeholderCover(payload, t)

  // Uploads are named adre-<wp id>-<n>.webp, so a re-run reuses what is already stored.
  const media = new Map<string, number>()
  for (const m of (await payload.find({ collection: 'media', where: { tenant: { equals: t }, filename: { like: 'adre-' } }, limit: 0, depth: 0 })).docs) {
    if (m.filename) media.set(m.filename, m.id)
  }

  /** Saved photos, uploaded once and reused (see `withPhotos`). */
  async function projectImages(p: Scraped) {
    const ids: number[] = []
    if (!withPhotos) return ids
    for (const [i, photo] of (await photos(p.id)).entries()) {
      const name = `adre-${p.id}-${photo.file}`
      let id = media.get(name)
      if (!id) {
        const data = await readFile(path.join(IMAGES, String(p.id), photo.file))
        const doc = await payload.create({
          collection: 'media',
          data: { alt: `${p.t}, developer render ${i + 1}`, tenant: t },
          file: { data, mimetype: 'image/webp', name, size: data.length },
          context: ctx,
        })
        id = doc.id
        media.set(name, id)
      }
      ids.push(id)
    }
    return ids
  }

  const areas = new Map<string, number>()
  for (const a of (await payload.find({ collection: 'areas', where: { tenant: { equals: t } }, limit: 0, depth: 0 })).docs) areas.set(a.slug!, a.id)

  const developers = new Map<string, number>()
  for (const d of (await payload.find({ collection: 'developers', where: { tenant: { equals: t } }, limit: 0, depth: 0 })).docs) {
    developers.set(d.slug!, d.id)
    developers.set(devKey(d.name), d.id)
  }

  // Keyed by the name: the source's own area slugs are not always right ("island" for Ramhan Island).
  async function areaId(name: string) {
    const key = slugify(name)
    const hit = areas.get(key)
    if (hit) return hit
    const doc = await payload.create({
      collection: 'areas',
      context: ctx,
      locale: 'en',
      data: { tenant: t, _status: 'published', name, slug: key, kind: 'community', summary: `${name}, Abu Dhabi: off-plan and ready residential projects.` },
    })
    areas.set(key, doc.id)
    return doc.id
  }

  async function developerId(name: string) {
    const key = devKey(name)
    const hit = developers.get(DEV_ALIASES[key] ?? key) ?? developers.get(slugify(name))
    if (hit) return hit
    const doc = await payload.create({
      collection: 'developers',
      context: ctx,
      locale: 'en',
      data: { tenant: t, _status: 'published', name, slug: slugify(name), partner: false },
    })
    developers.set(key, doc.id)
    developers.set(slugify(name), doc.id)
    return doc.id
  }

  const curated = new Set(PROJECTS.map((p) => p.slug))
  const tally = { created: 0, updated: 0, skipped: 0, failed: 0 }

  for (const p of scraped) {
    const slug = slugify(p.t)
    // "NOVAYAS by NORD" is La Maison's own "NOVAYAS", so compare without the "by …" too.
    if (curated.has(slug) || curated.has(slugify(p.t.replace(/\s+by\s+.*$/i, '')))) {
      tally.skipped++
      continue
    }
    try {
      const existing = (await payload.find({ collection: 'projects', where: { tenant: { equals: t }, slug: { equals: slug } }, limit: 1, depth: 0, draft: true })).docs[0]
      // On a live site a project with this slug may be an editor's; never overwrite it.
      // The one exception: with IMPORT_PHOTOS=yes, a project still on the placeholder
      // cover gets its photos, and nothing else changes.
      if (existing && !local) {
        const images = withPhotos && existing.cover === placeholder ? await projectImages(p) : []
        if (!images.length) {
          tally.skipped++
          continue
        }
        await payload.update({ collection: 'projects', id: existing.id, context: ctx, data: { cover: images[0], gallery: images.slice(1) } })
        tally.updated++
        continue
      }
      const developer = developerName(p) ?? 'Developer to be confirmed'
      const handover = handoverDate(p.hand)
      const state = status(p, handover)
      const f = facts(p, developer, state === 'ready')
      const images = await projectImages(p)
      const text = summary(f)
      const data = {
        tenant: t,
        _status: 'published' as const,
        title: p.t,
        slug,
        developer: await developerId(developer),
        area: await areaId(p.area[0]),
        status: state,
        handover,
        permitNumber: p.permit ?? undefined,
        summary: text,
        description: rich(null, description(f)),
        meta: { description: text },
        priceFrom: p.price ?? undefined,
        currency: 'AED' as const,
        priceOnRequest: !p.price,
        sizeFrom: p.size?.[0],
        sizeTo: p.size && p.size[1] !== p.size[0] ? p.size[1] : undefined,
        bedroomsFrom: p.beds?.[0],
        bedroomsTo: p.beds?.[1],
        propertyTypes: p.types as never,
        unitTypes: f.units.map((u) => ({
          name: unitName(u, f.types[0] ?? 'home'),
          bedrooms: u[0] ?? undefined,
          sizeFrom: u[1] ?? undefined,
          priceFrom: u[2] ?? undefined,
        })),
        paymentPlan: f.plan.map(([percent], i) => ({ percent, label: planLabel(f.plan, i) })),
        cover: images[0] ?? placeholder,
        gallery: images.slice(1),
        amenities: p.amen as never,
        nearby: p.near.map(([place, minutes, mode]) => ({ place, minutes, mode })),
        faqs: faqs(f),
      }
      if (existing) {
        await payload.update({ collection: 'projects', id: existing.id, locale: 'en', context: ctx, data })
        tally.updated++
      } else {
        await payload.create({ collection: 'projects', locale: 'en', context: ctx, data })
        tally.created++
      }
    } catch (err) {
      tally.failed++
      payload.logger.error(`${p.t} (${p.src}): ${err instanceof Error ? err.message : err}`)
    }
  }

  if (local) {
    // A re-run can rename a developer; drop the ones this import made that no project uses any more.
    const seeded = new Set(DEVELOPERS.map((d) => d.slug))
    for (const d of (await payload.find({ collection: 'developers', where: { tenant: { equals: t } }, limit: 0, depth: 0 })).docs) {
      if (seeded.has(d.slug!)) continue
      const used = await payload.count({ collection: 'projects', where: { developer: { equals: d.id } } })
      if (used.totalDocs === 0) await payload.delete({ collection: 'developers', id: d.id, context: ctx })
    }
  } else {
    // Writes skipped per-document revalidation; refresh the whole tenant on the live site once.
    const res = await fetch(`${process.env.LANDING_URL}/api/revalidate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.REVALIDATE_SECRET}`, 'content-type': 'application/json' },
      body: JSON.stringify({ tags: [`t:${t}`] }),
    }).catch((e: unknown) => e as Error)
    payload.logger.info(`landing revalidate: ${res instanceof Error ? res.message : res.status}`)
  }

  payload.logger.info(`abu-dhabi.realestate import → ${target}: ${JSON.stringify(tally)}`)
  process.exit(0)
}

await run()
