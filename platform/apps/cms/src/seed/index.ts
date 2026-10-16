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

/** Hands the service user's API key to the landing app for local development. */
async function writeLandingEnv(apiKey: string) {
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
  for (const t of seeded.docs) await payload.delete({ collection: 'tenants', id: t.id, context: ctx })
}

async function seed() {
  const payload = await getPayload({ config })
  await reset(payload)

  const lamaison = await payload.create({
    collection: 'tenants',
    data: {
      name: 'La Maison Real Estate',
      slug: 'lamaison',
      domains: [{ domain: 'localhost' }, { domain: 'lamaison.localhost' }],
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
        // The sections the current site carries, in its order.
        header: [
          { link: { label: 'Home', type: 'custom', url: '/' } },
          { link: { label: 'Exclusives', type: 'custom', url: '/#exclusives' } },
          { link: { label: 'Projects', type: 'custom', url: '/projects' } },
          { link: { label: 'Developers', type: 'custom', url: '/developers' } },
          { link: { label: 'Areas', type: 'custom', url: '/#areas' } },
          { link: { label: 'Blog', type: 'custom', url: '/blog' } },
          // About us closes the bar, as it does on the current site, and points at
          // the page rather than a homepage anchor. Contact lives on that page,
          // in the footer and behind the floating WhatsApp button.
          { link: { label: 'About us', type: 'custom', url: '/about-us' } },
        ],
        headerCta: { link: { label: 'WhatsApp an advisor', type: 'whatsapp' } },
        floatingWhatsApp: true,
        // UAE PDPL requires a published privacy policy; the page below ships as a
        // marked placeholder so the link is never dead while legal text is drafted.
        legal: [{ link: { label: 'Privacy policy', type: 'custom', url: '/privacy' } }],
        // Privacy policy and terms are added by the agency once its legal text exists.
      },
    })
  }

  const AR_NAV: Record<string, string> = {
    Home: 'الرئيسية',
    Exclusives: 'الحصريات',
    Projects: 'المشاريع',
    Developers: 'المطورون',
    Areas: 'المناطق',
    Blog: 'المدونة',
    'About us': 'من نحن',
    'WhatsApp an advisor': 'تواصل مع مستشار عبر واتساب',
    'Privacy policy': 'سياسة الخصوصية',
  }
  for (const nav of (await payload.find({ collection: 'navigation', depth: 0, limit: 10, where: { tenant: { in: [lamaison.id, demo.id] } } })).docs) {
    await payload.update({
      collection: 'navigation',
      id: nav.id,
      locale: 'ar',
      context: ctx,
      data: {
        _status: 'published',
        header: nav.header?.map((h) => ({ ...h, link: { ...h.link, label: AR_NAV[h.link?.label ?? ''] ?? h.link?.label } })),
        headerCta: { link: { ...nav.headerCta?.link, label: AR_NAV[nav.headerCta?.link?.label ?? ''] } },
        legal: nav.legal?.map((l) => ({ ...l, link: { ...l.link, label: AR_NAV[l.link?.label ?? ''] ?? l.link?.label } })),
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
   * About us: the page the masthead points at, carrying the sections the current
   * site's /about-us/ carries — story, vision, mission, expertise, office. The
   * figures come from Brand settings, so they cannot drift from the homepage.
   */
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
          heading: 'About *La Maison*',
          content: rich(
            'La Maison Real Estate is an Abu Dhabi brokerage for residential, commercial and investment property, built on bespoke advice rather than volume. Our advisors pair close knowledge of the capital’s market with the tools to act on it, and the detail we go into is the point: you should end up owning the right thing, at the right number, for the right reason.',
          ),
        },
        { blockType: 'stats', variant: 'large', useBrandFacts: true },
        {
          blockType: 'richText',
          variant: 'split',
          heading: 'Our *story*',
          content: rich([
            'La Maison was founded in 2018 to do real estate services differently in Abu Dhabi. Since then we have completed more than 2,000 projects and built over 1,130 client relationships, working directly with the developers shaping the capital.',
            'Trust, transparency and putting the client first are what the firm is built on. We advise homeowners, investors and businesses, and the same standard applies to a first apartment and to a portfolio.',
          ]),
        },
        {
          blockType: 'richText',
          variant: 'split',
          // Two short statements that answer the same question; one section keeps
          // them side by side instead of leaving two mostly empty bands.
          heading: 'Vision and *mission*',
          content: rich([
            { h3: 'Our vision' },
            'To provide unparalleled real estate services that turn dreams into reality — making every property decision seamless, informed and strategic.',
            { h3: 'Our mission' },
            'Win, make, give and do good. We strive for excellence in everything we take on, and we measure it by the success of the people around us: our clients, our agents and our employees alike.',
          ]),
        },
        {
          blockType: 'richText',
          variant: 'split',
          heading: 'Our *expertise*',
          content: rich([
            { h3: 'Property management' },
            'Residential and commercial oversight, from tenant relations to maintenance, so an owned asset stays an earning one.',
            { h3: 'Property sales and leasing' },
            'We connect buyers with sellers and landlords with tenants, and stay with the transaction from the first viewing through to handover.',
            { h3: 'Property investment' },
            'Strategic advice across residential and commercial portfolios, aimed at the return rather than the listing.',
            { h3: 'Innovative property solutions' },
            'Marketing that uses the digital platforms buyers actually search on, with creative advertising behind every mandate we take.',
          ]),
        },
        {
          blockType: 'contactDetails',
          variant: 'cards',
          heading: 'Come and *see us*',
          intro: 'Our office is on Al Najdah Street in Abu Dhabi. Call, email, or ask us anything on WhatsApp.',
        },
        {
          blockType: 'cta',
          variant: 'band',
          heading: 'Talk to an *advisor*',
          intro: 'Tell us what you are looking for and we will come back with what actually fits.',
          actions: [
            { link: { label: 'Book a free consultation', type: 'custom', url: '/#advisor' } },
            { link: { label: 'WhatsApp an advisor', type: 'whatsapp' } },
          ],
        },
      ],
    },
  })
  const AR_ABOUT: Record<string, unknown>[] = [
    {
      heading: 'عن *لا ميزون*',
      content: rich(
        'لا ميزون للعقارات وسيط عقاري في أبوظبي للعقارات السكنية والتجارية والاستثمارية، يقوم على الاستشارة المفصّلة لا على الكم. يجمع مستشارونا بين معرفة دقيقة بسوق العاصمة والأدوات اللازمة للتحرك فيه، والتفصيل الذي ندخل فيه هو جوهر العمل: أن ينتهي بك الأمر إلى تملّك الشيء الصحيح، بالرقم الصحيح، للسبب الصحيح.',
        'rtl',
      ),
    },
    {},
    {
      heading: '*قصتنا*',
      content: rich(
        [
          'تأسست لا ميزون عام 2018 لتقديم الخدمات العقارية في أبوظبي بأسلوب مختلف. أنجزنا منذ ذلك الحين أكثر من 2,000 مشروع وبنينا أكثر من 1,130 علاقة مع عملائنا، بالعمل المباشر مع المطورين الذين يصنعون ملامح العاصمة.',
          'الثقة والشفافية وتقديم مصلحة العميل أولاً هي الأسس التي قامت عليها الشركة. نقدم الاستشارة لأصحاب المنازل والمستثمرين والشركات، والمعيار نفسه ينطبق على أول شقة كما ينطبق على محفظة كاملة.',
        ],
        'rtl',
      ),
    },
    {
      heading: 'رؤيتنا *ورسالتنا*',
      content: rich(
        [
          { h3: 'رؤيتنا' },
          'أن نقدم خدمات عقارية لا تُضاهى تحوّل الأحلام إلى واقع — وتجعل كل قرار عقاري سلساً ومبنياً على المعرفة ومدروساً.',
          { h3: 'رسالتنا' },
          'أن نكسب ونصنع ونعطي ونفعل الخير. نسعى إلى التميّز في كل ما نتولاه، ونقيسه بنجاح من حولنا: عملائنا ووكلائنا وموظفينا على حد سواء.',
        ],
        'rtl',
      ),
    },
    {
      heading: '*خبراتنا*',
      content: rich(
        [
          { h3: 'إدارة الأملاك' },
          'إشراف على العقارات السكنية والتجارية، من العلاقة مع المستأجرين إلى الصيانة، ليبقى العقار المملوك عقاراً مُدرّاً للدخل.',
          { h3: 'بيع العقارات وتأجيرها' },
          'نربط المشترين بالبائعين والملاك بالمستأجرين، ونرافق الصفقة من أول معاينة حتى التسليم.',
          { h3: 'الاستثمار العقاري' },
          'استشارات مدروسة في المحافظ السكنية والتجارية، تستهدف العائد لا الإعلان.',
          { h3: 'حلول عقارية مبتكرة' },
          'تسويق يستخدم المنصات الرقمية التي يبحث فيها المشترون فعلاً، مع إعلانات مبتكرة خلف كل تفويض نتولاه.',
        ],
        'rtl',
      ),
    },
    {
      heading: 'تفضل *بزيارتنا*',
      intro: 'مكتبنا في شارع النجدة بأبوظبي. اتصل بنا أو راسلنا بالبريد أو اسألنا عبر واتساب.',
    },
    {
      heading: 'تحدث إلى *مستشار*',
      intro: 'أخبرنا بما تبحث عنه وسنعود إليك بما يناسبك فعلاً.',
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
      layout: about.layout?.map((b, i) => arLinks({ ...b, ...(AR_ABOUT[i] ?? {}) })) as never,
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

  // Demo tenant gets one page so isolation can be tested.
  await payload.create({
    collection: 'pages',
    context: ctx,
    data: { tenant: demo.id, _status: 'published', title: 'Home', slug: 'home', layout: [{ blockType: 'hero', variant: 'image', heading: 'Demo agency' }] },
  })

  payload.logger.info(`Seeded tenants lamaison (#${lamaison.id}) and demo-agency (#${demo.id}). Users: admin@, editor@, demo@platform.local`)
}

await seed()
process.exit(0)
