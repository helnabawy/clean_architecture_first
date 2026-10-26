/**
 * The Careers page, its footer link and two sample roles. Called by the full
 * seed, and runnable alone (`pnpm seed:careers`) against a database that
 * already holds the tenant: it creates only what is missing and never deletes.
 *
 * Copy states only what La Maison has confirmed. The hiring steps and FAQ are
 * drafts for La Maison to correct; team quotes and values are left for it to
 * supply, so the page never shows an invented voice.
 */
import type { Payload } from 'payload'

const ctx = { disableRevalidate: true }

const leaf = (text: string) => ({ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' })
const paragraphs = (parts: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: parts.map((p) => ({ type: 'paragraph', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, textFormat: 0, children: [leaf(p)] })),
  },
})

const EN = {
  title: 'Careers',
  meta: {
    title: 'Careers at La Maison Real Estate',
    description: 'Join La Maison, an Abu Dhabi real estate advisor. See open roles and send us your CV.',
  },
  hero: {
    heading: 'Build your career with *La Maison*',
    subheading:
      'We advise investors and families on Abu Dhabi property through personal, trusted relationships. If you want to grow as an advisor alongside leading developers, we would like to meet you.',
  },
  stats: { heading: 'La Maison *today*' },
  why: {
    heading: 'Why *La Maison*',
    items: [
      { title: 'Advice, not volume', text: 'We are a premium advisor, not a discount broker. You build lasting relationships with investors and families instead of chasing quick transactions.' },
      { title: 'Direct developer partnerships', text: 'Work with Abu Dhabi’s leading developers, including Aldar, Emaar, DAMAC, Eagle Hills and Nakheel, on projects you can explain with confidence.' },
      { title: 'Curated exclusives', text: 'La Maison Exclusives are mandates we hold ourselves. They give you something specific and trusted to put in front of clients.' },
      { title: 'Clients across borders', text: 'Many of our clients invest from overseas, and the conversation moves to WhatsApp and the phone. You work in the channels they already use, in English and Arabic.' },
    ],
  },
  vacancies: {
    heading: 'Current *vacancies*',
    intro: 'Open roles in our Abu Dhabi team. Not seeing a fit? Send your CV and we will be in touch when one opens.',
  },
  process: {
    heading: 'How *hiring* works',
    steps: [
      { title: 'Send your CV', text: 'We confirm as soon as it reaches us.' },
      { title: 'Introductory call', text: 'A recruiter talks through the role and your experience.' },
      { title: 'Meet the team', text: 'Meet your potential manager in person at our Abu Dhabi office.' },
      { title: 'Offer', text: 'We agree the details together and you sign your offer letter.' },
      { title: 'Onboarding', text: 'We prepare your documents and plan your first weeks.' },
    ],
  },
  apply: {
    heading: 'Ready to *join us*?',
    intro: 'Tell us a little about yourself and attach your CV.',
    successMessage: 'Thank you. We have your CV and a recruiter will be in touch.',
  },
  faq: {
    heading: 'Frequently asked *questions*',
    items: [
      { question: 'Do I need real estate experience?', answer: 'It depends on the role. Each vacancy states the experience it expects. If none fits yet, send a general application.' },
      { question: 'Can I apply for more than one role?', answer: 'Send one application and name the role you prefer. Choose “General application” if you are open to several.' },
      { question: 'Who can see my CV?', answer: 'Only the people who manage hiring at La Maison can open it. We use it to contact you about your application, as set out in our privacy policy.' },
    ],
  },
  actions: { vacancies: 'See open roles', cv: 'Send your CV' },
  footer: { heading: 'Company', link: 'Careers' },
}

const AR = {
  title: 'الوظائف',
  meta: {
    title: 'الوظائف في لا ميزون للعقارات',
    description: 'انضم إلى لا ميزون، المستشار العقاري في أبوظبي. اطّلع على الوظائف الشاغرة وأرسل سيرتك الذاتية.',
  },
  hero: {
    heading: 'ابنِ مسيرتك مع *لا ميزون*',
    subheading:
      'نقدّم الاستشارة العقارية للمستثمرين والعائلات في أبوظبي عبر علاقات شخصية موثوقة. إن كنت تريد أن تنمو مستشاراً إلى جانب كبرى شركات التطوير، فيسعدنا أن نلتقيك.',
  },
  stats: { heading: 'لا ميزون *اليوم*' },
  why: {
    heading: 'لماذا *لا ميزون*',
    items: [
      { title: 'استشارة لا كمّ', text: 'نحن مستشار عقاري مميز لا وسيط يبيع بالخصومات. تبني علاقات دائمة مع المستثمرين والعائلات بدلاً من مطاردة الصفقات السريعة.' },
      { title: 'شراكات مباشرة مع المطورين', text: 'اعمل مع كبار المطورين في أبوظبي، ومنهم آلدار وإعمار وداماك وإيجل هيلز وناخيل، على مشاريع تشرحها بثقة.' },
      { title: 'حصريات منتقاة', text: 'حصريات لا ميزون وكالات نمتلكها بأنفسنا، وتمنحك ما هو محدد وموثوق لتعرضه على العملاء.' },
      { title: 'عملاء من وراء الحدود', text: 'يستثمر كثير من عملائنا من الخارج، وتنتقل المحادثة إلى واتساب والهاتف. تعمل في القنوات التي يستخدمونها أصلاً، بالعربية والإنجليزية.' },
    ],
  },
  vacancies: {
    heading: '*الوظائف* الشاغرة',
    intro: 'وظائف شاغرة في فريقنا بأبوظبي. لا تجد ما يناسبك؟ أرسل سيرتك الذاتية وسنتواصل معك عند توفر وظيفة.',
  },
  process: {
    heading: 'كيف يجري *التوظيف*',
    steps: [
      { title: 'أرسل سيرتك الذاتية', text: 'نؤكد لك فور وصولها إلينا.' },
      { title: 'مكالمة تعريفية', text: 'يتحدث إليك أحد المسؤولين عن التوظيف حول الوظيفة وخبرتك.' },
      { title: 'التقِ بالفريق', text: 'تلتقي بمديرك المحتمل وجهاً لوجه في مكتبنا بأبوظبي.' },
      { title: 'العرض', text: 'نتفق معاً على التفاصيل وتوقّع خطاب العرض.' },
      { title: 'الانضمام', text: 'نجهّز أوراقك ونخطط لأسابيعك الأولى.' },
    ],
  },
  apply: {
    heading: 'هل أنت مستعد *للانضمام إلينا*؟',
    intro: 'عرّفنا بنفسك قليلاً وأرفق سيرتك الذاتية.',
    successMessage: 'شكراً لك. وصلتنا سيرتك الذاتية وسيتواصل معك أحد المسؤولين عن التوظيف.',
  },
  faq: {
    heading: 'الأسئلة *الشائعة*',
    items: [
      { question: 'هل أحتاج إلى خبرة في العقارات؟', answer: 'يعتمد ذلك على الوظيفة. تذكر كل وظيفة الخبرة المطلوبة. وإن لم تناسبك أي وظيفة بعد، فأرسل طلباً عاماً.' },
      { question: 'هل يمكنني التقديم على أكثر من وظيفة؟', answer: 'أرسل طلباً واحداً واذكر الوظيفة التي تفضلها. اختر «طلب عام» إن كنت منفتحاً على عدة وظائف.' },
      { question: 'من يستطيع الاطلاع على سيرتي الذاتية؟', answer: 'لا يفتحها إلا من يديرون التوظيف في لا ميزون. نستخدمها للتواصل معك بخصوص طلبك، وفق سياسة الخصوصية.' },
    ],
  },
  actions: { vacancies: 'اطّلع على الوظائف', cv: 'أرسل سيرتك الذاتية' },
  footer: { heading: 'الشركة', link: 'الوظائف' },
}

const SAMPLE_JOBS = [
  {
    slug: 'real-estate-sales-consultant',
    en: { title: 'Real Estate Sales Consultant', team: 'Sales', experience: 'Minimum 1 year', summary: 'Advise investors and families on Abu Dhabi off-plan and ready projects.' },
    ar: { title: 'مستشار مبيعات عقارية', team: 'المبيعات', experience: 'سنة واحدة على الأقل', summary: 'تقديم الاستشارة للمستثمرين والعائلات حول المشاريع قيد الإنشاء والجاهزة في أبوظبي.' },
    body: ['This is a sample role showing how a vacancy reads. Edit it, tick “Open” and publish it, or delete it.'],
  },
  {
    slug: 'listing-coordinator',
    en: { title: 'Listing Coordinator', team: 'Operations', experience: 'Entry level', summary: 'Keep project and listing details accurate and current across the site.' },
    ar: { title: 'منسق قوائم عقارية', team: 'العمليات', experience: 'مستوى مبتدئ', summary: 'الحفاظ على دقة تفاصيل المشاريع والقوائم وحداثتها في الموقع.' },
    body: ['This is a sample role showing how a vacancy reads. Edit it, tick “Open” and publish it, or delete it.'],
  },
]

type Row = { id?: string | null }

/** Arabic text for each block, aligned with the layout below. Rows keep their English ids so both languages land on the same row. */
function localise(layout: Record<string, unknown>[], ids: Row[]) {
  const withRows = <T extends Row>(rows: T[] | undefined, ar: object[]) => ar.map((r, i) => ({ ...r, id: rows?.[i]?.id }))
  return layout.map((b, i) => {
    const base = { ...b, id: ids[i]?.id }
    switch (b.blockType) {
      case 'hero':
        return {
          ...base,
          heading: AR.hero.heading,
          subheading: AR.hero.subheading,
          actions: withRows((b.actions as Row[]) ?? [], [
            { link: { ...((b.actions as { link: object }[])[0]!.link), label: AR.actions.vacancies } },
            { link: { ...((b.actions as { link: object }[])[1]!.link), label: AR.actions.cv } },
          ]),
        }
      case 'stats':
        return { ...base, heading: AR.stats.heading }
      case 'features':
        return { ...base, heading: AR.why.heading, items: withRows(b.items as Row[], AR.why.items) }
      case 'vacancies':
        return { ...base, heading: AR.vacancies.heading, intro: AR.vacancies.intro }
      case 'process':
        return { ...base, heading: AR.process.heading, steps: withRows(b.steps as Row[], AR.process.steps) }
      case 'application':
        return { ...base, heading: AR.apply.heading, intro: AR.apply.intro, successMessage: AR.apply.successMessage }
      case 'faq':
        return { ...base, heading: AR.faq.heading, items: withRows(b.items as Row[], AR.faq.items) }
      default:
        return base
    }
  })
}

export async function seedCareers(payload: Payload, tenant: number) {
  const existing = await payload.find({ collection: 'pages', where: { and: [{ tenant: { equals: tenant } }, { slug: { equals: 'careers' } }] }, limit: 1, depth: 0, locale: 'en' })
  if (!existing.docs.length) {
    // Reuse the team photograph the About page already carries, when it is there.
    const photo = (await payload.find({ collection: 'media', where: { and: [{ tenant: { equals: tenant } }, { filename: { like: 'team-officially-certified' } }] }, limit: 1, depth: 0 })).docs[0]

    const layout = [
      {
        blockType: 'hero',
        variant: 'image',
        heading: EN.hero.heading,
        subheading: EN.hero.subheading,
        ...(photo ? { media: photo.id } : {}),
        actions: [
          { link: { type: 'custom', url: '/careers#vacancies', label: EN.actions.vacancies } },
          { link: { type: 'custom', url: '/careers#apply', label: EN.actions.cv } },
        ],
      },
      { blockType: 'vacancies', heading: EN.vacancies.heading, intro: EN.vacancies.intro },
      { blockType: 'process', heading: EN.process.heading, steps: EN.process.steps },
      { blockType: 'application', heading: EN.apply.heading, intro: EN.apply.intro, successMessage: EN.apply.successMessage },
      { blockType: 'faq', variant: 'accordion', heading: EN.faq.heading, items: EN.faq.items },
      { blockType: 'stats', variant: 'large', heading: EN.stats.heading, useBrandFacts: true },
      { blockType: 'features', variant: 'list', heading: EN.why.heading, items: EN.why.items },
    ]
    const page = await payload.create({
      collection: 'pages',
      context: ctx,
      locale: 'en',
      data: { tenant, _status: 'published', title: EN.title, slug: 'careers', meta: EN.meta, layout: layout as never },
    })
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale: 'ar',
      context: ctx,
      data: {
        _status: 'published',
        title: AR.title,
        meta: AR.meta,
        layout: localise(page.layout as never, (page.layout ?? []) as Row[]) as never,
      },
    })
    payload.logger.info('Seeded the Careers page')
  }

  for (const job of SAMPLE_JOBS) {
    const found = await payload.find({ collection: 'jobs', where: { and: [{ tenant: { equals: tenant } }, { slug: { equals: job.slug } }] }, limit: 1, depth: 0 })
    if (found.docs.length) continue
    // Closed samples: they show editors the shape of a role without going live on the site.
    const doc = await payload.create({
      collection: 'jobs',
      context: ctx,
      locale: 'en',
      data: {
        tenant,
        _status: 'published',
        slug: job.slug,
        ...job.en,
        locations: ['Abu Dhabi'],
        workplace: 'onsite',
        employment: 'full-time',
        open: false,
        description: paragraphs(job.body) as never,
      },
    })
    await payload.update({ collection: 'jobs', id: doc.id, locale: 'ar', context: ctx, data: { _status: 'published', ...job.ar } })
  }

  await companyFooter(payload, tenant)
}

/** The team page lists every published member of the Team collection; the people themselves are added in the CMS. */
export async function seedTeamPage(payload: Payload, tenant: number) {
  const found = await payload.find({ collection: 'pages', where: { and: [{ tenant: { equals: tenant } }, { slug: { equals: 'our-team' } }] }, limit: 1, depth: 0 })
  if (found.docs.length) return
  const page = await payload.create({
    collection: 'pages',
    context: ctx,
    locale: 'en',
    data: {
      tenant,
      _status: 'published',
      title: 'Our team',
      slug: 'our-team',
      meta: { title: 'Our team', description: 'Meet the advisors at La Maison Real Estate, an Abu Dhabi brokerage.' },
      layout: [{ blockType: 'team', variant: 'grid', intro: 'The advisors who will guide you through buying, renting or investing in Abu Dhabi.' }],
    },
  })
  await payload.update({
    collection: 'pages',
    id: page.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      title: 'فريقنا',
      meta: { title: 'فريقنا', description: 'تعرف على مستشاري لا ميزون العقارية في أبوظبي.' },
      layout: page.layout?.map((b) => ({ ...b, intro: 'المستشارون الذين سيرافقونك في الشراء أو الإيجار أو الاستثمار في أبوظبي.' })) as never,
    },
  })
  payload.logger.info('Seeded the Our team page')
}

const COMPANY_LINKS = [
  { url: '/our-team', slug: 'our-team', en: 'Our team', ar: 'فريقنا' },
  { url: '/careers', slug: 'careers', en: EN.footer.link, ar: AR.footer.link },
]

/**
 * One "Company" footer column holding Our team and Careers, for the pages that
 * exist. An existing column is extended, never duplicated; other columns and
 * their Arabic labels are left as they are.
 */
async function companyFooter(payload: Payload, tenant: number) {
  const nav = (await payload.find({ collection: 'navigation', where: { tenant: { equals: tenant } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
  if (!nav) return
  const pages = await payload.find({ collection: 'pages', where: { and: [{ tenant: { equals: tenant } }, { slug: { in: COMPANY_LINKS.map((l) => l.slug) } }] }, limit: 10, depth: 0 })
  const wanted = COMPANY_LINKS.filter((l) => pages.docs.some((p) => p.slug === l.slug))

  const columns = nav.footerColumns ?? []
  const hasUrl = (c: (typeof columns)[number], url: string) => (c.links ?? []).some((l) => l.link?.url === url)
  let company = columns.find((c) => c.heading === EN.footer.heading || COMPANY_LINKS.some((l) => hasUrl(c, l.url)))
  const missing = wanted.filter((l) => !columns.some((c) => hasUrl(c, l.url)))
  if (!missing.length) return

  const added = missing.map((l) => ({ link: { type: 'custom' as const, url: l.url, label: l.en } }))
  const next = company
    ? columns.map((c) => (c === company ? { ...c, links: [...(c.links ?? []), ...added] } : c))
    : [...columns, { heading: EN.footer.heading, links: added }]
  await payload.update({ collection: 'navigation', id: nav.id, locale: 'en', context: ctx, data: { _status: 'published', footerColumns: next as never } })

  // Arabic: the same rows by id, with the new links and heading translated and everything else kept.
  const en = (await payload.findByID({ collection: 'navigation', id: nav.id, depth: 0, locale: 'en' })).footerColumns ?? []
  const ar = (await payload.findByID({ collection: 'navigation', id: nav.id, depth: 0, locale: 'ar', fallbackLocale: false })).footerColumns ?? []
  company = en.find((c) => c.heading === EN.footer.heading || COMPANY_LINKS.some((l) => hasUrl(c, l.url)))
  await payload.update({
    collection: 'navigation',
    id: nav.id,
    locale: 'ar',
    context: ctx,
    data: {
      _status: 'published',
      footerColumns: en.map((c) => {
        const arCol = ar.find((x) => x.id === c.id)
        return {
          id: c.id,
          heading: c === company ? AR.footer.heading : (arCol?.heading ?? c.heading),
          links: (c.links ?? []).map((l) => {
            const known = COMPANY_LINKS.find((k) => k.url === l.link?.url)
            const arLink = arCol?.links?.find((x) => x.id === l.id)
            return { id: l.id, link: { ...l.link, label: known?.ar ?? arLink?.link?.label ?? l.link?.label } }
          }),
        }
      }) as never,
    },
  })
  payload.logger.info(`Added ${missing.map((l) => l.en).join(' and ')} to the footer`)
}
