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
import { AREAS, DEVELOPERS, PROJECTS } from './lamaison'

const PASSWORD = process.env.SEED_PASSWORD ?? 'change-me-locally'
const ctx = { disableRevalidate: true }

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')
const MIME: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }

/** Renders published on lamaison-re.com; origins are listed in assets/sources.txt. */
async function upload(payload: Payload, tenant: number, file: string, alt: string) {
  const data = await readFile(path.join(ASSETS, file))
  return payload.create({
    collection: 'media',
    data: { alt, tenant },
    file: { data, mimetype: MIME[path.extname(file)] ?? 'application/octet-stream', name: file, size: data.length },
    context: ctx,
  })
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

const rich = (text: string) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      },
    ],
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
    [lamaison.id, 'La Maison', PRESETS.paintedHull!.tokens],
    [demo.id, 'Demo Agency', PRESETS.marinaNight!.tokens],
  ] as const) {
    await payload.create({ collection: 'themes', data: { tenant, name: `${name} theme`, ...toFields(tokens), _status: 'published' }, context: ctx })
    await payload.create({
      collection: 'navigation',
      context: ctx,
      data: {
        tenant,
        _status: 'published',
        header: [
          { link: { label: 'Exclusives', type: 'custom', url: '/#exclusives' } },
          { link: { label: 'Projects', type: 'custom', url: '/projects' } },
          { link: { label: 'Islands', type: 'custom', url: '/#islands' } },
          { link: { label: 'Speak to an advisor', type: 'custom', url: '/#advisor' } },
        ],
        headerCta: { link: { label: 'WhatsApp an advisor', type: 'whatsapp' } },
        // The sticky header already carries WhatsApp; a floating copy would repeat it.
        floatingWhatsApp: false,
        // Privacy policy and terms are added by the agency once its legal text exists.
      },
    })
  }

  const AR_NAV: Record<string, string> = {
    Exclusives: 'الحصريات',
    Projects: 'المشاريع',
    Islands: 'الجزر',
    'Speak to an advisor': 'تحدث مع مستشار',
    'WhatsApp an advisor': 'تواصل مع مستشار عبر واتساب',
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
      },
    })
  }

  await payload.create({
    collection: 'brand',
    context: ctx,
    data: {
      tenant: lamaison.id,
      _status: 'published',
      siteName: 'La Maison',
      legalName: 'La Maison Real Estate',
      tagline: 'Your gateway to prestige',
      description:
        'La Maison is an Abu Dhabi real estate brokerage for residential, commercial and investment property, specialising in Saadiyat, Yas, Al Reem and Jubail islands.',
      phone: '+971502553641',
      whatsapp: '971502553641',
      email: 'info@lamaison-re.com',
      address: 'Al Najdah Street, Al Danah, Zone 1, Abu Dhabi, UAE',
      socials: [{ platform: 'instagram', url: 'https://www.instagram.com/lamaison.re.uae/' }],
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
    const doc = await payload.create({
      collection: 'developers',
      context: ctx,
      data: { tenant: t, _status: 'published', name: d.name, slug: d.slug, summary: d.summary, website: d.website, partner: d.partner },
    })
    developers[d.slug] = doc.id
  }

  const areas: Record<string, number> = {}
  for (const a of AREAS) {
    const cover = a.cover ? await upload(payload, t, a.cover, a.name.en) : undefined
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
        description: rich(p.summary.en),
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
        description: rich(p.summary.ar),
        paymentPlan: doc.paymentPlan?.map((row, i) => ({ id: row.id, percent: row.percent, label: p.paymentPlan[i]!.label.ar })),
        faqs: doc.faqs?.map((row, i) => ({ id: row.id, question: p.faqs![i]!.q.ar, answer: p.faqs![i]!.a.ar })),
      },
    })
    projects[p.slug] = doc.id
  }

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
      layout: [
        { blockType: 'hero', variant: 'exclusives', heading: 'Abu Dhabi exclusives' },
        {
          blockType: 'projectGrid',
          variant: 'grid',
          heading: 'Latest projects in Abu Dhabi',
          intro: 'Off-plan and ready projects we advise on, with status, starting size and payment plan at a glance.',
          source: 'query',
          filter: { limit: 6 },
        },
        {
          blockType: 'areaTiles',
          variant: 'mosaic',
          heading: 'The islands',
          intro: 'Abu Dhabi\u2019s market is an archipelago. Each island has its own character, price band and buyer.',
          areas: Object.values(areas),
        },
        { blockType: 'logos', variant: 'grid', heading: 'Developers we work with', developers: Object.entries(developers).filter(([slug]) => slug !== 'la-maison-engineering').map(([, id]) => id) },
        {
          blockType: 'leadForm',
          variant: 'band',
          heading: 'Speak to an advisor',
          intro: 'Tell us what you are looking for. An advisor replies the same day, on WhatsApp if you prefer.',
          intent: 'consultation',
          submitLabel: 'Request a consultation',
          successMessage: 'Thank you. An advisor will contact you shortly.',
        },
      ],
    },
  })

  const AR_BLOCKS: Record<string, Record<string, string>> = {
    hero: { heading: 'حصريات أبوظبي' },
    projectGrid: {
      heading: 'أحدث المشاريع في أبوظبي',
      intro: 'مشاريع على الخارطة وجاهزة نقدم فيها الاستشارة، مع الحالة والمساحة الابتدائية وخطة السداد في لمحة.',
    },
    areaTiles: {
      heading: 'الجزر',
      intro: 'سوق أبوظبي أرخبيل من الجزر، ولكل جزيرة طابعها ونطاق أسعارها ومشتروها.',
    },
    logos: { heading: 'مطورون نعمل معهم' },
    leadForm: {
      heading: 'تحدث مع مستشار',
      intro: 'أخبرنا بما تبحث عنه. يرد عليك مستشار في اليوم نفسه، وعبر واتساب إن كنت تفضل.',
      submitLabel: 'اطلب استشارة',
      successMessage: 'شكراً لك. سيتواصل معك أحد المستشارين قريباً.',
    },
  }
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
      layout: home.layout?.map((b) => ({ ...b, ...(AR_BLOCKS[b.blockType] ?? {}) })) as never,
    },
  })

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
