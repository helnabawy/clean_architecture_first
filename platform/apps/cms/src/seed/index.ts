/**
 * Local seed: two tenants (La Maison + a demo agency), users for each role,
 * site identity, and a slice of La Maison's real content from the current site.
 * Run with `pnpm seed`. Idempotent: it wipes and recreates seed tenants.
 */
import { randomBytes } from 'crypto'
import { readFile, writeFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type Payload } from 'payload'
import { PRESETS } from '@platform/theme'

import config from '@payload-config'
import { toFields } from '@/collections/tenant-globals'
import { isLocalDatabase } from '@/lib/env'
import { seedCareers } from './careers'
import { AREAS, DEVELOPERS, GOOGLE_RATING, POST_CATEGORIES, POSTS, PROJECTS, TESTIMONIALS } from './lamaison'

const PASSWORD = process.env.SEED_PASSWORD ?? 'change-me-locally'
const ctx = { disableRevalidate: true }

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')
const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
}

/** Files pulled from the live site, by what each one is. See assets/lamaison/manifest.json. */
const LM = {
  logo: 'lamaison/logo-header.png',
  logoOnDark: 'lamaison/logo-header-dark.png',
  hero: 'lamaison/hero-skyline.jpg',
  team: 'lamaison/team-officially-certified.jpg',
  advisor: 'lamaison/agent-consultation-portrait.png',
  aboutBanner: 'lamaison/about-banner.png',
  aboutEvents: ['lamaison/about-event-1.jpeg', 'lamaison/about-event-2.jpeg', 'lamaison/about-event-3.jpeg'],
  areas: {
    'jubail-island': 'lamaison/area-jubail-island.jpg',
    'ramhan-island': 'lamaison/area-ramhan-island.jpg',
    'al-reem-island': 'lamaison/area-al-reem-island.jpg',
    'saadiyat-island': 'lamaison/area-saadiyat-island.jpg',
    'zayed-city': 'lamaison/area-zayed-city.jpg',
    'yas-island': 'lamaison/area-yas-island.webp',
  } as Record<string, string>,
  developers: {
    'nord-development': 'lamaison/developer-nord.png',
    'q-properties': 'lamaison/developer-q-properties.webp',
    binghatti: 'lamaison/developer-binghatti.webp',
    bloom: 'lamaison/developer-bloom.webp',
    damac: 'lamaison/developer-damac.webp',
    'dar-global': 'lamaison/developer-dar-global.webp',
    'eagle-hills': 'lamaison/developer-eagle-hills.webp',
    reportage: 'lamaison/developer-reportage.webp',
    tilal: 'lamaison/developer-tilal.webp',
    'nine-yards': 'lamaison/developer-9-yards.webp',
    aldar: 'lamaison/developer-aldar.png',
    emaar: 'lamaison/developer-emaar.webp',
    imkan: 'lamaison/developer-imkan.webp',
    mag: 'lamaison/developer-mag.webp',
    nakheel: 'lamaison/developer-nakheel.webp',
  } as Record<string, string>,
} as const

/**
 * Renders and photographs published on lamaison-re.com. Origins are listed in
 * assets/sources.txt, and each file under assets/lamaison/ carries a sidecar
 * naming the exact URL it came from.
 */
async function upload(payload: Payload, tenant: number, file: string, alt: string) {
  const data = await readFile(path.join(ASSETS, file))
  return payload.create({
    collection: 'media',
    data: { alt, tenant },
    file: {
      data,
      mimetype: MIME[path.extname(file)] ?? 'application/octet-stream',
      name: path.basename(file),
      size: data.length,
    },
    context: ctx,
  })
}

/** Uploads once and remembers, so a file shared by two sections is stored once. */
function uploader(payload: Payload, tenant: number) {
  const seen = new Map<string, Promise<{ id: number }>>()
  return (file: string, alt: string) => {
    const hit = seen.get(file)
    if (hit) return hit
    const job = upload(payload, tenant, file, alt).then((m) => ({ id: m.id }))
    seen.set(file, job)
    return job
  }
}

/** Extra La Maison hosts for deployed sites, e.g. `SEED_LAMAISON_DOMAINS=lamaison-landing.vercel.app`. */
const EXTRA_DOMAINS = (process.env.SEED_LAMAISON_DOMAINS ?? '')
  .split(',')
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean)
  .map((domain) => ({ domain }))

/**
 * Hands the service user's API key to the landing app for local development.
 * Seeding a remote database prints the key instead, for the host's env vars.
 */
async function writeLandingEnv(apiKey: string) {
  if (!isLocalDatabase()) {
    console.log(`\nRemote database: set CMS_API_KEY=${apiKey} on the landing app.\n`)
    return
  }
  const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../landing/.env.local')
  const env = [
    `CMS_URL=http://localhost:3000`,
    `CMS_API_KEY=${apiKey}`,
    `PREVIEW_SECRET=${process.env.PREVIEW_SECRET ?? ''}`,
    `REVALIDATE_SECRET=${process.env.REVALIDATE_SECRET ?? ''}`,
  ].join('\n')
  await writeFile(file, env + '\n')
}

const leaf = (text: string) => ({ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 })

/** Button labels that live inside blocks rather than in navigation. */
const AR_LABELS: Record<string, string> = {
  'All exclusives': 'كل الحصريات',
  'Book a free consultation': 'احجز استشارة مجانية',
  'WhatsApp an advisor': 'تواصل مع مستشار عبر واتساب',
}

type SeedLink = { label?: string | null }
type Linked = { actions?: { link?: SeedLink }[]; cta?: { link?: SeedLink } }

/**
 * Localises the button labels inside a block. Each row keeps its id, so Payload
 * files the Arabic label against the English row it belongs to instead of
 * replacing the array and losing the link's type and target.
 */
function arLinks(block: object): object {
  const b = block as Linked
  const label = (l: SeedLink | undefined) => (l ? { ...l, label: AR_LABELS[l.label ?? ''] ?? l.label } : l)
  return {
    ...block,
    ...(b.actions ? { actions: b.actions.map((a) => ({ ...a, link: label(a.link) })) } : {}),
    ...(b.cta?.link ? { cta: { ...b.cta, link: label(b.cta.link) } } : {}),
  }
}

/** A Lexical passage: a plain string is a paragraph, `{ h3 }` a sub-heading above one. */
type Passage = string | { h3: string }

const rich = (body: Passage | Passage[], direction: 'ltr' | 'rtl' = 'ltr') => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction,
    children: (Array.isArray(body) ? body : [body]).map((part) =>
      typeof part === 'string'
        ? { type: 'paragraph', format: '' as const, indent: 0, version: 1, direction, textFormat: 0, children: [leaf(part)] }
        : { type: 'heading', tag: 'h3', format: '' as const, indent: 0, version: 1, direction, children: [leaf(part.h3)] },
    ),
  },
})

async function reset(payload: Payload) {
  // Users first: their tenant rows reference the tenants deleted below.
  await payload.delete({ collection: 'users', where: { email: { like: '@platform.local' } } })
  const seeded = await payload.find({ collection: 'tenants', where: { slug: { in: ['lamaison', 'demo-agency'] } }, limit: 10 })
  const ids = seeded.docs.map((t) => t.id)
  // Deleting a tenant leaves its documents behind with no owner. Left to pile
  // up, editors open a stale copy whose edits never reach the site (its slug
  // now belongs to the fresh copy), and media filenames collide with the next
  // run's. So clear the seeded tenants' content, and anything orphaned before.
  const scoped = payload.config.collections.filter((c) => c.fields.some((f) => 'name' in f && f.name === 'tenant'))
  for (const { slug } of scoped) {
    await payload.delete({
      collection: slug as 'pages',
      where: { or: [{ tenant: { in: ids } }, { tenant: { exists: false } }] },
      overrideAccess: true,
      context: ctx,
    })
  }
  for (const id of ids) await payload.delete({ collection: 'tenants', id, context: ctx })
}

/**
 * The seed wipes its tenants, so a remote database must be named on purpose:
 * `SEED_TARGET=staging`, or `SEED_TARGET=production SEED_CONFIRM_PRODUCTION=yes`.
 */
function assertSeedTarget() {
  if (isLocalDatabase()) return
  const target = process.env.SEED_TARGET
  if (target === 'staging') return
  if (target === 'production' && process.env.SEED_CONFIRM_PRODUCTION === 'yes') return
  console.error(
    target === 'production'
      ? 'Refusing to seed production without SEED_CONFIRM_PRODUCTION=yes (it deletes and recreates the seeded tenants).'
      : 'Refusing to seed a remote database without SEED_TARGET=staging (or SEED_TARGET=production).',
  )
  process.exit(1)
}

async function seed() {
  assertSeedTarget()
  const payload = await getPayload({ config })
  await reset(payload)

  const lamaison = await payload.create({
    collection: 'tenants',
    data: {
      name: 'La Maison Real Estate',
      slug: 'lamaison',
      domains: [...EXTRA_DOMAINS, { domain: 'localhost' }, { domain: 'lamaison.localhost' }],
      defaultLocale: 'en',
      enabledLocales: ['en', 'ar'],
    },
  })
  const demo = await payload.create({
    collection: 'tenants',
    data: { name: 'Demo Agency', slug: 'demo-agency', domains: [{ domain: 'demo.localhost' }], enabledLocales: ['en', 'ar'] },
  })

  await payload.create({
    collection: 'users',
    data: { name: 'Platform Admin', email: 'admin@platform.local', password: PASSWORD, roles: ['super-admin'] },
  })
  const apiKey = randomBytes(24).toString('hex')
  await payload.create({
    collection: 'users',
    data: { name: 'Landing service', email: 'service@platform.local', password: PASSWORD, roles: ['service'], enableAPIKey: true, apiKey },
  })
  await writeLandingEnv(apiKey)
  await payload.create({
    collection: 'users',
    data: {
      name: 'La Maison Editor',
      email: 'editor@platform.local',
      password: PASSWORD,
      roles: ['user'],
      tenants: [{ tenant: lamaison.id, roles: ['tenant-admin'] }],
    },
  })
  await payload.create({
    collection: 'users',
    data: {
      name: 'Demo Editor',
      email: 'demo@platform.local',
      password: PASSWORD,
      roles: ['user'],
      tenants: [{ tenant: demo.id, roles: ['editor'] }],
    },
  })
  await payload.create({
    collection: 'users',
    data: {
      name: 'La Maison Marketing',
      email: 'marketing@platform.local',
      password: PASSWORD,
      roles: ['user'],
      tenants: [{ tenant: lamaison.id, roles: ['marketing'] }],
    },
  })
  await payload.create({
    collection: 'users',
    data: {
      name: 'La Maison HR',
      email: 'hr@platform.local',
      password: PASSWORD,
      roles: ['user'],
      tenants: [{ tenant: lamaison.id, roles: ['hr'] }],
    },
  })

  // ── Site identity ───────────────────────────────────────────────────────
  for (const [tenant, name, tokens] of [
    [lamaison.id, 'La Maison', PRESETS.laMaison!.tokens],
    [demo.id, 'Demo Agency', PRESETS.marinaNight!.tokens],
  ] as const) {
    await payload.create({ collection: 'themes', data: { tenant, name: `${name} theme`, ...toFields(tokens), _status: 'published' }, context: ctx })
    await payload.create({
      collection: 'navigation',
      context: ctx,
      data: {
        tenant,
        _status: 'published',
        // Everything that is listed for sale or rent sits under one menu, so the
        // bar stays short: home, the work, the partners, the writing, the firm.
        header: [
          { link: { label: 'Home', type: 'custom', url: '/' } },
          {
            link: { label: 'Our work', type: 'custom' },
            children: [
              { link: { label: 'Areas', type: 'custom', url: '/#areas' } },
              { link: { label: 'Projects', type: 'custom', url: '/projects' } },
              { link: { label: 'Buy', type: 'custom', url: '/action/buy' } },
              { link: { label: 'Rent', type: 'custom', url: '/action/rent' } },
            ],
          },
          { link: { label: 'Partners', type: 'custom', url: '/developers' } },
          { link: { label: 'Blog', type: 'custom', url: '/blog' } },
          // About us closes the bar, as it does on the current site, and points at
          // the page rather than a homepage anchor. Contact lives on that page,
          // in the footer and behind the floating WhatsApp button.
          { link: { label: 'About us', type: 'custom', url: '/about-us' } },
        ],
        headerCta: { enabled: true, link: { label: 'WhatsApp an advisor', type: 'whatsapp' } },
        floatingWhatsApp: true,
        // UAE PDPL requires a published privacy policy; the page below ships as a
        // marked placeholder so the link is never dead while legal text is drafted.
        legal: [{ link: { label: 'Privacy policy', type: 'custom', url: '/privacy' } }],
        footerColumns: [{ heading: 'Company', links: [{ link: { label: 'Our team', type: 'custom', url: '/our-team' } }] }],
        // Privacy policy and terms are added by the agency once its legal text exists.
      },
    })
  }

  const AR_NAV: Record<string, string> = {
    Home: 'الرئيسية',
    'Our work': 'أعمالنا',
    Projects: 'المشاريع',
    Buy: 'شراء',
    Rent: 'إيجار',
    Partners: 'شركاؤنا',
    Areas: 'المناطق',
    Blog: 'المدونة',
    'About us': 'من نحن',
    'WhatsApp an advisor': 'تواصل مع مستشار عبر واتساب',
    'Privacy policy': 'سياسة الخصوصية',
    Company: 'الشركة',
    'Our team': 'فريقنا',
  }
  for (const nav of (await payload.find({ collection: 'navigation', depth: 0, limit: 10, where: { tenant: { in: [lamaison.id, demo.id] } } })).docs) {
    await payload.update({
      collection: 'navigation',
      id: nav.id,
      locale: 'ar',
      context: ctx,
      data: {
        _status: 'published',
        header: nav.header?.map((h) => ({
          ...h,
          link: { ...h.link, label: AR_NAV[h.link?.label ?? ''] ?? h.link?.label },
          children: h.children?.map((c) => ({ ...c, link: { ...c.link, label: AR_NAV[c.link?.label ?? ''] ?? c.link?.label } })),
        })),
        headerCta: { ...nav.headerCta, link: { ...nav.headerCta?.link, label: AR_NAV[nav.headerCta?.link?.label ?? ''] } },
        legal: nav.legal?.map((l) => ({ ...l, link: { ...l.link, label: AR_NAV[l.link?.label ?? ''] ?? l.link?.label } })),
        footerColumns: nav.footerColumns?.map((c) => ({
          ...c,
          heading: AR_NAV[c.heading ?? ''] ?? c.heading,
          links: c.links?.map((l) => ({ ...l, link: { ...l.link, label: AR_NAV[l.link?.label ?? ''] ?? l.link?.label } })),
        })),
      },
    })
  }

  const lmAsset = uploader(payload, lamaison.id)
  const lmLogo = await lmAsset(LM.logo, 'La Maison Real Estate')
  const lmLogoOnDark = await lmAsset(LM.logoOnDark, 'La Maison Real Estate')

  await payload.create({
    collection: 'brand',
    context: ctx,
    data: {
      tenant: lamaison.id,
      _status: 'published',
      logo: lmLogo.id,
      logoOnDark: lmLogoOnDark.id,
      siteName: 'La Maison',
      legalName: 'La Maison Real Estate',
      tagline: 'Your gateway to prestige',
      description:
        'La Maison is an Abu Dhabi real estate brokerage for residential, commercial and investment property, specialising in Saadiyat, Yas, Al Reem and Jubail islands.',
      phone: '+971502553641',
      whatsapp: '971502553641',
      email: 'info@lamaison-re.com',
      address: 'Al Najdah Street, Al Danah, Zone 1, Abu Dhabi, UAE',
      socials: [
        { platform: 'instagram', url: 'https://www.instagram.com/lamaison.re.uae/' },
        { platform: 'facebook', url: 'https://www.facebook.com/lamaisonrealestate.ae' },
        { platform: 'linkedin', url: 'https://www.linkedin.com/company/la-maison-real-estate' },
      ],
      foundingYear: 2018,
      // Confirmed by La Maison (2026-10). The homepage's 100k customers / 2014 / AED 10B figures are retired.
      facts: [
        { label: 'Operating since', value: '2018', source: 'La Maison' },
        { label: 'Completed projects', value: '2,000+', source: 'La Maison' },
        { label: 'Client relationships', value: '1,130+', source: 'La Maison' },
      ],
    },
  })
  const lmBrand = (await payload.find({ collection: 'brand', where: { tenant: { equals: lamaison.id } }, depth: 0 })).docs[0]!
  await payload.update({
    collection: 'brand',
    id: lmBrand.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      siteName: 'لا ميزون',
      tagline: 'بوابتك إلى العقار المميز',
      description:
        'لا ميزون وسيط عقاري في أبوظبي للعقارات السكنية والتجارية والاستثمارية، متخصص في جزر السعديات وياس والريم والجبيل.',
      address: 'شارع النجدة، الدانة، المنطقة 1، أبوظبي، الإمارات العربية المتحدة',
      facts: lmBrand.facts?.map((f) => ({
        id: f.id,
        label: { 'Operating since': 'نعمل منذ', 'Completed projects': 'مشروع منجز', 'Client relationships': 'علاقة مع العملاء' }[f.label] ?? f.label,
        value: f.value,
      })),
    },
  })
  await payload.create({
    collection: 'brand',
    context: ctx,
    data: { tenant: demo.id, _status: 'published', siteName: 'Demo Agency', description: 'A demo tenant used to verify isolation.' },
  })

  // ── La Maison content ───────────────────────────────────────────────────
  const t = lamaison.id

  const developers: Record<string, number> = {}
  for (const d of DEVELOPERS) {
    const mark = LM.developers[d.slug]
    const logo = mark ? await lmAsset(mark, `${d.name} logo`) : undefined
    const doc = await payload.create({
      collection: 'developers',
      context: ctx,
      data: {
        tenant: t,
        _status: 'published',
        name: d.name,
        slug: d.slug,
        summary: d.summary,
        website: d.website,
        partner: d.partner,
        logo: logo?.id,
        founded: d.founded,
        headquarters: d.headquarters,
        about: d.about ? rich(d.about) : undefined,
        facts: d.facts,
        faqs: d.faqs,
      },
    })
    developers[d.slug] = doc.id
  }

  const areas: Record<string, number> = {}
  for (const a of AREAS) {
    // The live site's own area photograph wins; the older project render is the fallback.
    const file = LM.areas[a.slug] ?? a.cover
    const cover = file ? await lmAsset(file, a.name.en) : undefined
    const doc = await payload.create({
      collection: 'areas',
      context: ctx,
      locale: 'en',
      data: { tenant: t, _status: 'published', name: a.name.en, slug: a.slug, summary: a.summary.en, paint: a.paint, cover: cover?.id, kind: 'community', featured: true },
    })
    await payload.update({ collection: 'areas', id: doc.id, locale: 'ar', context: ctx, data: { name: a.name.ar, summary: a.summary.ar, _status: 'published' } })
    areas[a.slug] = doc.id
  }

  const projects: Record<string, number> = {}
  for (const p of PROJECTS) {
    const images = []
    for (const [i, file] of p.images.entries()) images.push(await upload(payload, t, file, `${p.title.en}, developer render ${i + 1}`))
    const doc = await payload.create({
      collection: 'projects',
      context: ctx,
      locale: 'en',
      data: {
        tenant: t,
        _status: 'published',
        title: p.title.en,
        slug: p.slug,
        developer: developers[p.developer]!,
        area: areas[p.area]!,
        status: p.status,
        exclusive: p.exclusive ?? false,
        summary: p.summary.en,
        meta: { description: p.metaDescription },
        priceFrom: p.priceFrom,
        priceOnRequest: !p.priceFrom,
        sizeFrom: p.sizeFrom,
        sizeTo: p.sizeTo,
        bedroomsFrom: p.bedroomsFrom,
        bedroomsTo: p.bedroomsTo,
        propertyTypes: p.propertyTypes as never,
        handover: p.handover,
        permitNumber: p.permitNumber,
        paymentPlan: p.paymentPlan.map((x) => ({ label: x.label.en, percent: x.percent })),
        cover: images[0]!.id,
        gallery: images.slice(1).map((i) => i.id),
        amenities: p.amenities as never,
        faqs: p.faqs?.map((f) => ({ question: f.q.en, answer: f.a.en })),
      },
    })
    // Arabic: localized fields only; array rows keep their ids so labels line up.
    await payload.update({
      collection: 'projects',
      id: doc.id,
      locale: 'ar',
      context: ctx,
      data: {
        _status: 'published',
        title: p.title.ar,
        summary: p.summary.ar,
        paymentPlan: doc.paymentPlan?.map((row, i) => ({ id: row.id, percent: row.percent, label: p.paymentPlan[i]!.label.ar })),
        faqs: doc.faqs?.map((row, i) => ({ id: row.id, question: p.faqs![i]!.q.ar, answer: p.faqs![i]!.a.ar })),
      },
    })
    projects[p.slug] = doc.id
  }

  const GOOGLE_PROFILE_URL = 'https://www.google.com/maps/search/?api=1&query=La+Maison+Real+Estate+L.L.C+Abu+Dhabi'

  // Real Google reviews, shown with La Maison's permission. The aggregate is the
  // widget's own figure, never computed from the handful quoted here.
  for (const r of TESTIMONIALS) {
    await payload.create({
      collection: 'testimonials',
      context: ctx,
      locale: 'en',
      data: {
        tenant: t,
        author: r.author,
        rating: r.rating,
        source: 'google',
        date: r.reviewedOn,
        body: r.quote,
        // Long quotes clamp on the card, so each one carries the listing it came from.
        sourceUrl: GOOGLE_PROFILE_URL,
        approved: true,
      },
    })
  }

  const heroPhoto = await lmAsset(LM.hero, 'The Abu Dhabi skyline at dusk, seen from the Corniche')
  const advisorPhoto = await lmAsset(LM.advisor, 'A La Maison advisor')

  const home = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant: t,
      _status: 'published',
      title: 'Home',
      slug: 'home',
      meta: {
        title: 'La Maison Real Estate: Abu Dhabi exclusives and off-plan advice',
        description:
          'Exclusive villas and off-plan projects on Yas, Saadiyat, Al Reem and Jubail islands, with the facts investors ask first and a direct line to an advisor.',
      },
      /*
       * The sections of the current lamaison-re.com homepage, in its order.
       * Asterisks mark the gold half of a two-tone heading.
       */
      layout: [
        {
          blockType: 'hero',
          variant: 'image',
          heading: 'Your gateway to *prestige*',
          subheading: 'Exceptional homes across Abu Dhabi\u2019s islands, with the facts investors ask first.',
          media: heroPhoto.id,
          showSearch: true,
        },
        {
          blockType: 'projectGrid',
          variant: 'grid',
          heading: 'La Maison Exclusives in *Abu Dhabi*',
          intro: 'Exclusive mandates. Prime locations. Only at La Maison.',
          source: 'query',
          filter: { exclusiveOnly: true, limit: 3 },
          cta: { link: { label: 'All exclusives', type: 'custom', url: '/projects' } },
        },
        {
          blockType: 'projectGrid',
          variant: 'grid',
          heading: 'Latest projects in *Abu Dhabi*',
          intro: 'Off-plan and ready projects we advise on, with status, starting size and payment plan at a glance.',
          source: 'query',
          filter: { limit: 3 },
        },
        {
          blockType: 'cta',
          variant: 'band',
          heading: 'Exceptional homes on *Abu Dhabi\u2019s islands*',
          intro: 'Curated mandates and direct developer partnerships, matched to what you are actually looking for.',
          actions: [
            { link: { label: 'Book a free consultation', type: 'custom', url: '/#advisor' } },
            { link: { label: 'WhatsApp an advisor', type: 'whatsapp' } },
          ],
        },
        {
          blockType: 'areaTiles',
          variant: 'mosaic',
          heading: 'The best areas in *Abu Dhabi*',
          intro: 'Six neighbourhoods where our investors and residents buy, each with its own character and price band.',
          areas: Object.values(areas),
        },
        {
          blockType: 'richText',
          variant: 'prose',
          heading: 'About *us*',
          content: rich(
            'La Maison Real Estate is an Abu Dhabi brokerage for residential, commercial and investment property. We specialise in the capital\u2019s islands \u2014 Saadiyat, Yas, Al Reem and Jubail \u2014 and advise on off-plan releases and completed homes alike. Our work is built on curated exclusive mandates and direct partnerships with Abu Dhabi\u2019s developers, so the figures we give you are the current ones.',
          ),
        },
        { blockType: 'stats', variant: 'large', useBrandFacts: true },
        /*
         * The reference runs an office walkthrough video here. La Maison has not
         * supplied the file, and the only team photograph scraped from the live
         * site has a "Great Place To Work — Officially Certified" badge burned
         * into it. PRODUCT.md records no awards, so publishing it would assert a
         * certification nothing in the product's evidence supports. The slot is
         * left for the agency to fill with the walkthrough through the `video`
         * block, or with an unbranded team photograph through `imageBand`.
         */
        {
          blockType: 'reviews',
          variant: 'wall',
          heading: 'Reviews about *our company*',
          intro: 'What our clients say, straight from our Google listing.',
          showRating: true,
          minRating: 4,
          limit: 6,
          aggregate: {
            score: GOOGLE_RATING.rating,
            count: GOOGLE_RATING.count,
            source: 'google',
            profileName: 'La Maison Real Estate L.L.C',
            profileUrl: GOOGLE_PROFILE_URL,
          },
        },
        {
          blockType: 'logos',
          variant: 'grid',
          heading: 'Our *partners*',
          intro: 'Direct partnerships with the developers building Abu Dhabi.',
          developers: Object.entries(developers)
            .filter(([slug]) => slug !== 'la-maison-engineering')
            .map(([, id]) => id),
        },
        {
          blockType: 'leadForm',
          variant: 'agent',
          heading: 'Our *experts* will help you now',
          intro: 'Tell us what you are looking for and an advisor will be in touch, on WhatsApp if you prefer.',
          intent: 'consultation',
          portrait: advisorPhoto.id,
          submitLabel: 'Book your free consultation',
          successMessage: 'Thank you. An advisor will contact you shortly.',
        },
      ],
    },
  })

  /*
   * Keyed by position, not block type: the homepage carries two project grids
   * and they do not share a heading. Asterisks mark the gold half, as in English.
   */
  const AR_BLOCKS: Record<string, unknown>[] = [
    {
      heading: 'بوابتك إلى *التميّز*',
      subheading: 'منازل استثنائية في جزر أبوظبي، مع الحقائق التي يسأل عنها المستثمرون أولاً.',
    },
    {
      heading: 'حصريات لا ميزون في *أبوظبي*',
      intro: 'تفويضات حصرية. مواقع مميزة. في لا ميزون وحدها.',
    },
    {
      heading: 'أحدث المشاريع في *أبوظبي*',
      intro: 'مشاريع على الخارطة وجاهزة نقدم فيها الاستشارة، مع الحالة والمساحة الابتدائية وخطة السداد في لمحة.',
    },
    {
      heading: 'منازل استثنائية في *جزر أبوظبي*',
      intro: 'تفويضات منتقاة وشراكات مباشرة مع المطورين، تُطابق ما تبحث عنه فعلاً.',
    },
    {
      heading: 'أفضل المناطق في *أبوظبي*',
      intro: 'ست مناطق يشتري فيها مستثمرونا وسكاننا، لكل منها طابعها ونطاق أسعارها.',
    },
    {
      heading: 'من *نحن*',
      content: rich(
        'لا ميزون للعقارات وسيط عقاري في أبوظبي للعقارات السكنية والتجارية والاستثمارية. نتخصص في جزر العاصمة — السعديات وياس والريم والجبيل — ونقدم الاستشارة في الإصدارات على الخارطة والمنازل الجاهزة على حد سواء. يقوم عملنا على تفويضات حصرية منتقاة وشراكات مباشرة مع مطوري أبوظبي، لتكون الأرقام التي نعطيك إياها هي الأرقام الحالية.',
        'rtl',
      ),
    },
    {},
    {
      heading: 'آراء *عملائنا*',
      intro: 'ما يقوله عملاؤنا، مباشرة من صفحتنا على جوجل.',
    },
    {
      heading: '*شركاؤنا*',
      intro: 'شراكات مباشرة مع المطورين الذين يبنون أبوظبي.',
    },
    {
      heading: '*خبراؤنا* في خدمتك الآن',
      intro: 'أخبرنا بما تبحث عنه وسيتواصل معك أحد المستشارين، عبر واتساب إن كنت تفضل.',
      submitLabel: 'احجز استشارتك المجانية',
      successMessage: 'شكراً لك. سيتواصل معك أحد المستشارين قريباً.',
    },
  ]
  await payload.update({
    collection: 'pages',
    id: home.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'الرئيسية',
      meta: {
        title: 'لا ميزون للعقارات: حصريات أبوظبي واستشارات المشاريع على الخارطة',
        description: 'فلل حصرية ومشاريع على الخارطة في جزر ياس والسعديات والريم والجبيل، مع الحقائق التي يسأل عنها المستثمرون أولاً وتواصل مباشر مع مستشار.',
      },
      layout: home.layout?.map((b, i) => arLinks({ ...b, ...(AR_BLOCKS[i] ?? {}) })) as never,
    },
  })

  /*
   * About us: the page the masthead points at, following the live site's
   * /about-us/ section for section — intro and banner, story, the event
   * slideshow, vision beside mission, the expertise accordion, the partner
   * carousel and the three contact cards.
   */
  const aboutBanner = await lmAsset(LM.aboutBanner, 'La Maison Real Estate: we’ve got the home that you’re looking for')
  const aboutEvents = await Promise.all(
    LM.aboutEvents.map((f, i) => lmAsset(f, `The La Maison team meeting buyers at a property exhibition, photograph ${i + 1}`)),
  )
  const about = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant: t,
      _status: 'published',
      title: 'About us',
      slug: 'about-us',
      meta: {
        title: 'About La Maison Real Estate: an Abu Dhabi brokerage since 2018',
        description:
          'Who we are, how we work and what we have completed: an Abu Dhabi brokerage for residential, commercial and investment property, advising on the capital’s islands.',
      },
      layout: [
        {
          blockType: 'richText',
          variant: 'prose',
          heading: 'Have a look about *La Maison Real Estate*',
          content: rich(
            'La Maison Real Estate epitomizes professional excellence in the real estate sector. Specializing in bespoke solutions, our agency offers a curated portfolio featuring luxury properties and strategic investment opportunities. Our seasoned team, characterized by market acumen and technological proficiency, is dedicated to delivering exceptional service. Clients entrust us for our meticulous attention to detail, innovative strategies, and unwavering commitment to achieving optimal outcomes. Choose La Maison Real Estate to elevate your real estate experience – a harmonious blend of professionalism, expertise, and success.',
          ),
          media: aboutBanner.id,
        },
        {
          blockType: 'richText',
          variant: 'split',
          heading: 'Have a look about *our story*',
          content: rich(
            'La Maison was founded with a vision to redefine real estate services by delivering exceptional results and long-term value for our clients. Over the years, we have established ourselves as a market leader, successfully handling 2000+ completed projects, fostering 1130+ strong client relationships, and partnering with some of the most reputable real estate developers in the region. We believe in going beyond just transactions – our approach is built on trust, transparency, and customer-centric solutions that cater to the unique needs of homeowners, investors, and businesses alike.',
          ),
        },
        {
          blockType: 'gallery',
          variant: 'slideshow',
          images: aboutEvents.map((m) => m.id),
        },
        {
          blockType: 'richText',
          variant: 'columns',
          content: rich([
            { h3: 'Our Vision' },
            'At La Maison Real Estate, we are driven by a passion for excellence. Our vision is to provide unparalleled real estate services that turn dreams into reality. We aim to offer clients a seamless and rewarding experience, ensuring that every property decision is informed, strategic, and beneficial.',
            { h3: 'Our Mission' },
            'Our mission is simple: Win, Make, Give, and Do Good. We strive for excellence in everything we do, always aiming to be the best. We empower our clients, agents, and employees to achieve financial success, helping them build a strong and secure future.',
          ]),
        },
        {
          blockType: 'faq',
          variant: 'accordion',
          heading: 'Our *expertise*',
          intro: 'Get the best from the builders',
          items: [
            {
              question: 'Property management',
              answer:
                'This service involves overseeing and maintaining a variety of properties, both residential (homes, apartments) and commercial (offices, retail spaces). La Maison manages everything from tenant relationships and property maintenance to ensuring compliance with local laws. This helps property owners save time, avoid stress, and ensure their properties are well-maintained and profitable.',
            },
            {
              question: 'Property sales & leasing',
              answer:
                'La Maison acts as an intermediary to connect buyers and sellers of real estate. Whether it’s helping people purchase a new home or leasing commercial spaces to businesses, this service provides expert guidance and support throughout the buying or leasing process, ensuring clients find the best property for their needs.',
            },
            {
              question: 'Property investment',
              answer:
                'For those looking to invest in real estate, La Maison offers strategic advice on how to maximize returns. This includes identifying high-potential properties, managing investment portfolios, and guiding clients toward profitable property opportunities. Whether it’s residential or commercial properties, the goal is to help investors grow their wealth through smart real estate choices.',
            },
            {
              question: 'Innovative property solutions',
              answer:
                'La Maison stays ahead of the competition by using innovative marketing strategies to sell or lease properties. This includes leveraging technology, digital platforms, and creative advertising techniques to attract more buyers or tenants. They provide unique solutions that set them apart from traditional real estate companies, ensuring a more successful outcome for their clients.',
            },
          ],
        },
        {
          blockType: 'logos',
          variant: 'marquee',
          heading: 'Our *partners*',
          intro: 'Get the best from the builders',
          developers: Object.entries(developers)
            .filter(([slug]) => slug !== 'la-maison-engineering')
            .map(([, id]) => id),
        },
        {
          blockType: 'contactDetails',
          variant: 'cards',
        },
        {
          blockType: 'leadForm',
          variant: 'band',
          heading: 'Talk to an *advisor*',
          intro: 'Tell us what you are looking for and we will come back with what actually fits.',
          intent: 'consultation',
          submitLabel: 'Send',
          successMessage: 'Thank you. An advisor will contact you shortly.',
        },
      ],
    },
  })
  const AR_ABOUT: Record<string, unknown>[] = [
    {
      heading: 'تعرّف على *لا ميزون للعقارات*',
      content: rich(
        'تجسّد لا ميزون للعقارات التميّز المهني في القطاع العقاري. نتخصص في الحلول المصممة حسب الطلب، ونقدم محفظة مختارة من العقارات الفاخرة وفرص الاستثمار المدروسة. فريقنا الخبير، بمعرفته العميقة بالسوق وإتقانه للتقنية، ملتزم بتقديم خدمة استثنائية. يثق بنا عملاؤنا لاهتمامنا الدقيق بالتفاصيل واستراتيجياتنا المبتكرة والتزامنا الراسخ بتحقيق أفضل النتائج. اختر لا ميزون للعقارات لترتقي بتجربتك العقارية — مزيج متناغم من الاحترافية والخبرة والنجاح.',
        'rtl',
      ),
    },
    {
      heading: 'تعرّف على *قصتنا*',
      content: rich(
        'تأسست لا ميزون برؤية تهدف إلى إعادة تعريف الخدمات العقارية من خلال تحقيق نتائج استثنائية وقيمة طويلة الأمد لعملائنا. وعلى مر السنين رسّخنا مكانتنا كشركة رائدة في السوق، فأنجزنا أكثر من 2000 مشروع، وبنينا أكثر من 1130 علاقة متينة مع العملاء، وتشاركنا مع نخبة من أكثر المطورين العقاريين سمعة في المنطقة. نؤمن بأن عملنا يتجاوز مجرد الصفقات — فنهجنا قائم على الثقة والشفافية والحلول التي تضع العميل أولاً وتلبي الاحتياجات الخاصة لأصحاب المنازل والمستثمرين والشركات على حد سواء.',
        'rtl',
      ),
    },
    {},
    {
      content: rich(
        [
          { h3: 'رؤيتنا' },
          'في لا ميزون للعقارات، يحركنا شغف بالتميّز. رؤيتنا أن نقدم خدمات عقارية لا تُضاهى تحوّل الأحلام إلى واقع، وأن نمنح عملاءنا تجربة سلسة ومجزية، تضمن أن يكون كل قرار عقاري مبنياً على المعرفة ومدروساً ومفيداً.',
          { h3: 'رسالتنا' },
          'رسالتنا بسيطة: أن نكسب ونصنع ونعطي ونفعل الخير. نسعى إلى التميّز في كل ما نقوم به، ونطمح دائماً لأن نكون الأفضل. نمكّن عملاءنا ووكلاءنا وموظفينا من تحقيق النجاح المالي، ونساعدهم على بناء مستقبل قوي وآمن.',
        ],
        'rtl',
      ),
    },
    {
      heading: '*خبراتنا*',
      intro: 'احصل على الأفضل من المطورين',
      items: [
        {
          question: 'إدارة الأملاك',
          answer:
            'تشمل هذه الخدمة الإشراف على مجموعة متنوعة من العقارات وصيانتها، السكنية منها (المنازل والشقق) والتجارية (المكاتب والمحال). تتولى لا ميزون كل شيء من العلاقة مع المستأجرين وصيانة العقار إلى ضمان الالتزام بالأنظمة المحلية، ليوفّر الملاك وقتهم ويتجنبوا العناء وتبقى عقاراتهم في حالة جيدة ومُدرّة للدخل.',
        },
        {
          question: 'بيع العقارات وتأجيرها',
          answer:
            'تعمل لا ميزون وسيطاً يربط بين مشتري العقارات وبائعيها. سواء كان ذلك مساعدة الناس على شراء منزل جديد أو تأجير مساحات تجارية للشركات، تقدم هذه الخدمة إرشاداً ودعماً متخصصاً طوال عملية الشراء أو التأجير، لضمان أن يجد العملاء العقار الأنسب لاحتياجاتهم.',
        },
        {
          question: 'الاستثمار العقاري',
          answer:
            'لمن يتطلع إلى الاستثمار في العقار، تقدم لا ميزون استشارات مدروسة لتعظيم العائد، تشمل تحديد العقارات ذات الإمكانات العالية وإدارة المحافظ الاستثمارية وتوجيه العملاء نحو الفرص المربحة. سواء كانت عقارات سكنية أو تجارية، فالهدف مساعدة المستثمرين على تنمية ثرواتهم عبر خيارات عقارية ذكية.',
        },
        {
          question: 'حلول عقارية مبتكرة',
          answer:
            'تتقدم لا ميزون على منافسيها باستخدام استراتيجيات تسويق مبتكرة لبيع العقارات وتأجيرها، تشمل توظيف التقنية والمنصات الرقمية وأساليب الإعلان الإبداعية لجذب مزيد من المشترين أو المستأجرين. نقدم حلولاً فريدة تميزنا عن شركات العقار التقليدية وتضمن نتائج أنجح لعملائنا.',
        },
      ],
    },
    {
      heading: '*شركاؤنا*',
      intro: 'احصل على الأفضل من المطورين',
    },
    {},
    {
      heading: 'تحدث إلى *مستشار*',
      intro: 'أخبرنا بما تبحث عنه وسنعود إليك بما يناسبك فعلاً.',
      submitLabel: 'إرسال',
      successMessage: 'شكراً لك. سيتواصل معك أحد مستشارينا قريباً.',
    },
  ]
  await payload.update({
    collection: 'pages',
    id: about.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'من نحن',
      meta: {
        title: 'عن لا ميزون للعقارات: وسيط عقاري في أبوظبي منذ 2018',
        description:
          'من نحن وكيف نعمل وما أنجزناه: وسيط عقاري في أبوظبي للعقارات السكنية والتجارية والاستثمارية، يقدم الاستشارة في جزر العاصمة.',
      },
      // The expertise rows keep their ids, so Arabic lands on the same rows as English.
      layout: about.layout?.map((b, i) => {
        const ar = AR_ABOUT[i] ?? {}
        const rows = 'items' in b ? b.items : undefined
        const items = Array.isArray(ar.items) ? ar.items.map((row, j) => ({ ...row, id: rows?.[j]?.id })) : undefined
        return arLinks({ ...b, ...ar, ...(items ? { items } : {}) })
      }) as never,
    },
  })

  /*
   * A placeholder privacy policy, marked as one. PDPL makes the page a legal
   * requirement and the lead form's consent line points at it, so shipping the
   * route with an honest "not yet written" notice beats shipping a dead link or
   * inventing legal text the agency never approved.
   */
  const privacy = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant: t,
      _status: 'published',
      title: 'Privacy policy',
      slug: 'privacy',
      meta: { title: 'Privacy policy', description: 'How La Maison Real Estate handles personal data.' },
      layout: [
        {
          blockType: 'richText',
          variant: 'prose',
          heading: 'Privacy *policy*',
          content: rich(
            'This policy has not been published yet. La Maison is preparing it to meet the UAE Personal Data Protection Law, and it will set out what personal data we collect through this site, why we collect it, how long we keep it, who we share it with, and how you can ask to see, correct or delete your data. Until it is published, you can ask us these questions directly: email info@lamaison-re.com or call +971 50 255 3641.',
          ),
        },
      ],
    },
  })
  await payload.update({
    collection: 'pages',
    id: privacy.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'سياسة الخصوصية',
      layout: privacy.layout?.map((b) => ({
        ...b,
        heading: 'سياسة *الخصوصية*',
        content: rich(
          'لم تُنشر هذه السياسة بعد. تعمل لا ميزون على إعدادها بما يتوافق مع قانون حماية البيانات الشخصية في الإمارات، وستوضح البيانات الشخصية التي نجمعها عبر هذا الموقع وسبب جمعها ومدة الاحتفاظ بها ومع من نشاركها وكيف يمكنك طلب الاطلاع عليها أو تصحيحها أو حذفها. وإلى حين نشرها، يمكنك توجيه هذه الأسئلة إلينا مباشرة: info@lamaison-re.com أو ‎+971502553641.',
          'rtl',
        ),
      })) as never,
    },
  })

  /*
   * The blog: the index's heading and SEO copy live in a `blog` page so editors
   * own them; the articles are the twelve most recent from the current site,
   * with their featured images; excerpt only, since the full WordPress bodies have not been migrated.
   */
  const blog = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant: t,
      _status: 'published',
      title: 'Blog',
      slug: 'blog',
      meta: { title: 'Real estate blog', description: 'Market news, new launches and life in the UAE, from the La Maison team.' },
    },
  })
  await payload.update({
    collection: 'pages',
    id: blog.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'المدونة',
      meta: { title: 'مدونة العقارات', description: 'أخبار السوق والمشاريع الجديدة والحياة في الإمارات، من فريق لا ميزون.' },
    },
  })
  // The developers index: like the blog, its heading and SEO copy live in a page.
  const developersPage = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant: t,
      _status: 'published',
      title: 'Developers in Abu Dhabi',
      slug: 'developers',
      meta: {
        title: 'Real estate developers in Abu Dhabi',
        description: 'The developers whose projects La Maison advises on, from Abu Dhabi’s master developers to boutique villa builders.',
      },
    },
  })
  await payload.update({
    collection: 'pages',
    id: developersPage.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'المطورون العقاريون في أبوظبي',
      meta: {
        title: 'المطورون العقاريون في أبوظبي',
        description: 'المطورون الذين تقدم لا ميزون الاستشارة في مشاريعهم، من كبار المطورين في أبوظبي إلى بناة الفلل المتخصصين.',
      },
    },
  })
  // The team page lists every published member of the Team collection; the people themselves are added in the CMS.
  const teamPage = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant: t,
      _status: 'published',
      title: 'Our team',
      slug: 'our-team',
      meta: { title: 'Our team', description: 'Meet the advisors at La Maison Real Estate, an Abu Dhabi brokerage.' },
      layout: [
        {
          blockType: 'team',
          variant: 'grid',
          intro: 'The advisors who will guide you through buying, renting or investing in Abu Dhabi.',
        },
      ],
    },
  })
  await payload.update({
    collection: 'pages',
    id: teamPage.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'فريقنا',
      meta: { title: 'فريقنا', description: 'تعرف على مستشاري لا ميزون العقارية في أبوظبي.' },
      layout: teamPage.layout?.map((b) => ({
        ...b,
        intro: 'المستشارون الذين سيرافقونك في الشراء أو الإيجار أو الاستثمار في أبوظبي.',
      })),
    },
  })
  const categories: Record<string, number> = {}
  for (const c of POST_CATEGORIES) {
    const doc = await payload.create({ collection: 'categories', locale: 'en', data: { tenant: t, title: c.title.en, slug: c.slug } })
    await payload.update({ collection: 'categories', id: doc.id, locale: 'ar', data: { title: c.title.ar } })
    categories[c.slug] = doc.id
  }
  for (const post of POSTS) {
    const cover = await lmAsset(post.image, post.title)
    await payload.create({
      collection: 'posts',
      context: ctx,
      locale: 'en',
      data: {
        tenant: t,
        _status: 'published',
        title: post.title,
        slug: post.slug,
        excerpt: post.summary,
        cover: cover.id,
        categories: (post.categories ?? []).map((c) => categories[c]!),
        publishedAt: post.publishedAt,
      },
    })
  }

  await seedCareers(payload, lamaison.id)

  // Demo tenant gets one page so isolation can be tested.
  await payload.create({
    collection: 'pages',
    context: ctx,
    data: { tenant: demo.id, _status: 'published', title: 'Home', slug: 'home', layout: [{ blockType: 'hero', variant: 'image', heading: 'Demo agency' }] },
  })

  payload.logger.info(`Seeded tenants lamaison (#${lamaison.id}) and demo-agency (#${demo.id}). Users: admin@, editor@, demo@, marketing@, hr@platform.local`)
}

await seed()
process.exit(0)
