/**
 * Marsa View Residences (IMKAN, Al Reem Island): the project and its campaign
 * page, in English and Arabic.
 *
 *   MV_ASSETS=<folder of the kit>   default ~/Downloads/Marsa View
 *
 * Sizes, amenities and drive times come from IMKAN's brochure; starting prices
 * and the payment plan from marsaviewreemisland.com. The ADREC permit and
 * project numbers are the ones La Maison supplied.
 *
 * The floor plans are cut from the brochure into data/marsa-view-assets/
 * (gitignored) before this runs.
 *
 * Re-runnable: the project and page are matched by slug and updated, and uploads
 * named mv-* are reused. The brochure link is left alone unless set below, so a
 * value added in the CMS survives a re-run. Locally both
 * are published; against any other database (which also needs
 * ALLOW_REMOTE_DB=true) they stay drafts unless MV_PUBLISH=yes. MV_TEXT_ONLY=yes
 * skips every upload and keeps the images the project already has. MV_FRESH_UPLOADS=yes uploads every
 * image again instead of reusing the mv-* media already there.
 *
 * Run with `pnpm seed:marsa-view`.
 */
import { existsSync } from 'fs'
import { readFile } from 'fs/promises'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'

import config from '@payload-config'
import { assertSafeDatabase, isLocalDatabase } from '@/lib/env'

const ctx = { disableRevalidate: true }
const SLUG = 'marsa-view'
const KIT = process.env.MV_ASSETS ?? path.join(os.homedir(), 'Downloads', 'Marsa View')
const PLANS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'marsa-view-assets')

type L = { en: string; ar: string }

/* ── Images ─────────────────────────────────────────────── */

/** `hq` renders go full-bleed in the image slider, so they keep 3,840px at higher quality and carry a caption. */
type Img = { key: string; file: string; alt: L; logo?: boolean; hq?: boolean; caption?: L }

const cgi = (name: string) => path.join(KIT, 'CGIs', `${name}.jpg`)

const IMAGES = {
  hero: { key: 'hero-waterfront', file: cgi('towers-waterfront'), alt: { en: 'The Marsa View towers on the Al Reem Island waterfront at golden hour', ar: 'أبراج مارسا فيو على واجهة جزيرة الريم البحرية وقت الغروب' } },
  living: { key: 'living', file: cgi('living'), alt: { en: 'A Marsa View living room with floor-to-ceiling sea views', ar: 'غرفة معيشة في مارسا فيو بإطلالة بحرية من الأرض حتى السقف' } },
  dining: { key: 'dining', file: cgi('dining'), alt: { en: 'Open-plan dining and living space', ar: 'مساحة مفتوحة للطعام والمعيشة' } },
  livingCity: { key: 'living-city', file: cgi('living-city'), alt: { en: 'A corner living room looking over the water and the city', ar: 'غرفة معيشة في الزاوية تطل على البحر والمدينة' } },
  livingSea: { key: 'living-sea', file: cgi('living-sea'), alt: { en: 'A four-bedroom living room wrapped in sea views', ar: 'غرفة معيشة لشقة بأربع غرف نوم تحيط بها الإطلالات البحرية' } },
  gym: { key: 'gym', file: cgi('gym'), alt: { en: 'The podium gym opening onto the water', ar: 'صالة اللياقة المطلة على البحر' } },
  kids: { key: 'kids-club', file: cgi('kids-club'), alt: { en: 'The kids’ club and play area', ar: 'نادي الأطفال ومنطقة اللعب' } },
  lounge: { key: 'lounge', file: cgi('lounge'), alt: { en: 'The residents’ lounge', ar: 'صالة السكان' } },
  promenade: { key: 'promenade', file: cgi('promenade'), alt: { en: 'The shaded Corniche Al Reem promenade', ar: 'ممشى كورنيش الريم المظلل' } },
  bedroom: { key: 'bedroom-view', file: cgi('bedroom-view'), alt: { en: 'A bedroom with the sea at sunset', ar: 'غرفة نوم تطل على البحر عند الغروب' } },
  lobby: { key: 'lobby', file: cgi('lobby'), alt: { en: 'The double-height residential lobby', ar: 'ردهة المبنى بارتفاع طابقين' } },
  gardens: { key: 'gardens', file: cgi('gardens'), alt: { en: 'Stepped garden terraces and seating', ar: 'تراسات حدائق متدرجة وجلسات خارجية' } },
  masterplan: { key: 'masterplan', file: cgi('masterplan'), alt: { en: 'Makers District masterplan showing Marsa View on Corniche Al Reem', ar: 'المخطط العام لميكرز ديستركت وموقع مارسا فيو على كورنيش الريم' } },
  logo: { key: 'logo-white', file: path.join(KIT, 'Branding', 'marsa-view-logo.png'), alt: { en: 'Marsa View Residences', ar: 'مارسا فيو ريزيدنسز' }, logo: true },
  plan1: { key: 'plan-1br', file: path.join(PLANS, 'plan-1br.png'), alt: { en: 'Floor plan of a one-bedroom apartment, type 01', ar: 'مخطط شقة بغرفة نوم واحدة، النموذج 01' } },
  plan2: { key: 'plan-2br', file: path.join(PLANS, 'plan-2br.png'), alt: { en: 'Floor plan of a two-bedroom apartment, type 01', ar: 'مخطط شقة بغرفتي نوم، النموذج 01' } },
  plan3: { key: 'plan-3br', file: path.join(PLANS, 'plan-3br.png'), alt: { en: 'Floor plan of a three-bedroom apartment, type 01', ar: 'مخطط شقة بثلاث غرف نوم، النموذج 01' } },
  plan4: { key: 'plan-4br', file: path.join(PLANS, 'plan-4br.png'), alt: { en: 'Floor plan of the four-bedroom apartment', ar: 'مخطط الشقة بأربع غرف نوم' } },
} satisfies Record<string, Img>

const SLIDES: Img[] = [
  { key: 'hq-towers', file: cgi('towers-terrace'), alt: IMAGES.hero.alt, caption: { en: 'Pixel architecture rising from the waterfront', ar: 'عمارة «بكسل» ترتفع من الواجهة البحرية' } },
  { key: 'hq-pool', file: cgi('pool'), alt: { en: 'The infinity pool at sunset', ar: 'المسبح اللامتناهي عند الغروب' }, caption: { en: 'The infinity pool, with the city across the water', ar: 'المسبح اللامتناهي والمدينة على الضفة الأخرى' } },
  { key: 'hq-living-sea', file: cgi('living-sea'), alt: IMAGES.livingSea.alt, caption: { en: 'Living spaces that open to the sea', ar: 'مساحات معيشة تنفتح على البحر' } },
  { key: 'hq-gardens', file: cgi('gardens'), alt: IMAGES.gardens.alt, caption: { en: 'Garden terraces and sunken lounges', ar: 'تراسات الحدائق والجلسات الغائرة' } },
  { key: 'hq-promenade-night', file: cgi('promenade-night'), alt: { en: 'The promenade with cafés and shops in the evening', ar: 'الممشى بمقاهيه ومتاجره في المساء' }, caption: { en: 'Evenings on Corniche Al Reem', ar: 'أمسيات على كورنيش الريم' } },
  { key: 'hq-beach', file: cgi('beach'), alt: { en: 'The Makers District beach', ar: 'شاطئ ميكرز ديستركت' }, caption: { en: 'Makers District beach', ar: 'شاطئ ميكرز ديستركت' } },
  { key: 'hq-evening', file: cgi('towers-evening'), alt: { en: 'Marsa View from the water in the evening', ar: 'مارسا فيو من البحر في المساء' }, caption: { en: 'Marsa View from the water', ar: 'مارسا فيو من البحر' } },
  { key: 'hq-night', file: cgi('tower-night'), alt: { en: 'The residential entrance at night', ar: 'مدخل المبنى السكني ليلاً' }, caption: { en: 'The residential arrival at night', ar: 'مدخل السكان ليلاً' } },
].map((s) => ({ ...s, hq: true }))

/* IMKAN's brochure on Google Drive, one file for both languages. The usercontent address with confirm=t
 * downloads straight away; drive.google.com/uc stops at a virus-scan warning for a file this large (180 MB). */
const BROCHURE_FILE = 'https://drive.usercontent.google.com/download?id=1t8zPstKmNB5oXnPmFe6ix2AFrK2ytSv9&export=download&confirm=t'
const BROCHURE_LINK: L = { en: BROCHURE_FILE, ar: BROCHURE_FILE }

async function upload(payload: Payload, tenant: number, img: Img): Promise<number> {
  const name = `mv-${img.key}.${img.logo ? 'png' : 'webp'}`
  // Media is stored as WebP whatever is uploaded. On Vercel Blob the stored name carries random suffixes
  // (mv-living-<30 chars>.webp), so match the key exactly: mv-living must not pick up mv-living-sea.
  const stem = `mv-${img.key}`
  const ours = (f?: string | null) => Boolean(f) && (f === `${stem}.webp` || new RegExp(`^${stem}(-\\d+)?(-[A-Za-z0-9]{30})+\\.webp$`).test(f!))
  const found = await payload.find({ collection: 'media', where: { and: [{ tenant: { equals: tenant } }, { filename: { like: stem } }] }, limit: 50, depth: 0 })
  const reuse = process.env.MV_FRESH_UPLOADS === 'yes' ? undefined : found.docs.find((d) => ours(d.filename))
  if (reuse) return reuse.id
  if (!existsSync(img.file)) throw new Error(`Missing asset ${img.file}`)
  const source = await readFile(img.file)
  // The wordmark is rose gold in the brochure, on flat teal; over a render it only reads in white, so keep its alpha and whiten it.
  const data = img.logo
    ? await sharp(source).resize({ width: 1200 }).linear([0, 0, 0, 1], [255, 255, 255, 0]).png().toBuffer()
    : img.hq
      ? await sharp(source).resize({ width: 3840, withoutEnlargement: true }).webp({ quality: 90 }).toBuffer()
      : await sharp(source).resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer()
  const doc = await payload.create({
    collection: 'media',
    locale: 'en',
    data: { alt: img.alt.en, caption: img.caption?.en, tenant },
    file: { data, mimetype: img.logo ? 'image/png' : 'image/webp', name, size: data.length },
    context: ctx,
  })
  // The Arabic alt text goes straight to the table: a Payload update of an upload re-sends the file to
  // Vercel Blob, and on production that stored the wrong image under every name.
  await payload.db.drizzle.execute(sql`
    insert into media_locales (alt, caption, _locale, _parent_id) values (${img.alt.ar}, ${img.caption?.ar ?? null}, 'ar', ${doc.id})
    on conflict (_locale, _parent_id) do update set alt = excluded.alt, caption = excluded.caption`)
  payload.logger.info(`  uploaded ${name}`)
  return doc.id
}

/* ── Project facts ──────────────────────────────────────── */

/* Built-up areas in square feet, as the brochure gives them: smallest and largest layout per bedroom count. */
const UNITS = [
  { name: { en: '1 bedroom', ar: 'غرفة نوم واحدة' }, bedrooms: 1, sizeFrom: 768, sizeTo: 1037, price: 1_750_000, image: 'living', plan: 'plan1' },
  { name: { en: '2 bedrooms + maid’s room', ar: 'غرفتا نوم + غرفة خادمة' }, bedrooms: 2, sizeFrom: 1434, sizeTo: 2172, price: 2_730_000, image: 'dining', plan: 'plan2' },
  { name: { en: '3 bedrooms + maid’s room', ar: '3 غرف نوم + غرفة خادمة' }, bedrooms: 3, sizeFrom: 2022, sizeTo: 2669, price: 4_490_000, image: 'livingCity', plan: 'plan3' },
  { name: { en: '4 bedrooms + maid’s room', ar: '4 غرف نوم + غرفة خادمة' }, bedrooms: 4, sizeFrom: 2627, sizeTo: 2627, price: 5_660_000, image: 'livingSea', plan: 'plan4' },
] as const

const instalment = (en: string, ar: string, whenEn: string, whenAr: string) => ({ label: { en, ar }, percent: 5, when: { en: whenEn, ar: whenAr } })

const PLAN = [
  { label: { en: 'On booking', ar: 'عند الحجز' }, percent: 10, when: { en: 'To reserve your home', ar: 'لحجز وحدتك' } },
  instalment('1st instalment', 'الدفعة 1', '30 June 2027', '30 يونيو 2027'),
  instalment('2nd instalment', 'الدفعة 2', '30 November 2027', '30 نوفمبر 2027'),
  instalment('3rd instalment', 'الدفعة 3', '30 April 2028', '30 أبريل 2028'),
  instalment('4th instalment', 'الدفعة 4', '30 September 2028', '30 سبتمبر 2028'),
  instalment('5th instalment', 'الدفعة 5', '28 February 2029', '28 فبراير 2029'),
  instalment('6th instalment', 'الدفعة 6', '30 July 2029', '30 يوليو 2029'),
  { label: { en: 'On completion', ar: 'عند الإنجاز' }, percent: 60, when: { en: '28 February 2030', ar: '28 فبراير 2030' } },
]

/* Not a developer offer: the three figures a buyer asks for first, as a strip under the hero. */
const HIGHLIGHTS = [
  { figure: { en: '10%', ar: '10%' }, label: { en: 'secures your home on booking', ar: 'تحجز بها وحدتك' } },
  { figure: { en: '60%', ar: '60%' }, label: { en: 'paid only on completion', ar: 'تُدفع عند الإنجاز فقط' } },
  { figure: { en: '20 min', ar: '20 دقيقة' }, label: { en: 'to Downtown Abu Dhabi', ar: 'إلى وسط مدينة أبوظبي' } },
]

const AMENITY_GROUPS = [
  { title: { en: 'Move with a view', ar: 'رياضة بإطلالة' }, image: 'gym', items: { en: ['Adult infinity pool', 'Indoor podium gym', 'Outdoor workout terrace', 'Pull-up bars, monkey bars and core benches', 'Cycling and walking paths'], ar: ['مسبح لامتناهٍ للكبار', 'صالة لياقة داخلية في الطابق المرتفع', 'تراس للتمارين في الهواء الطلق', 'أجهزة عقلة وسلالم ومقاعد لتمارين البطن', 'مسارات للدراجات والمشي'] } },
  { title: { en: 'Room to grow up', ar: 'مساحة للصغار' }, image: 'kids', items: { en: ['Kids’ club with timber slide and ball pit', 'Craft tables', 'Shaded outdoor play park', 'Balance trails and springers', 'Children’s splash pool'], ar: ['نادي أطفال بزحليقة خشبية وحوض كرات', 'طاولات للأشغال اليدوية', 'حديقة لعب خارجية مظللة', 'مسارات توازن وألعاب نابضة', 'مسبح رذاذ للأطفال'] } },
  { title: { en: 'Work, gather, unwind', ar: 'للعمل واللقاء والاسترخاء' }, image: 'lounge', items: { en: ['Residents’ lounge', 'Co-working areas and library nooks', 'Billiards table', 'Stepped garden terraces and sunken lounges', 'Charcoal BBQ stations'], ar: ['صالة السكان', 'مساحات عمل مشتركة وزوايا للقراءة', 'طاولة بلياردو', 'تراسات حدائق متدرجة وجلسات غائرة', 'مواقد شواء على الفحم'] } },
  { title: { en: 'The waterfront, downstairs', ar: 'الواجهة البحرية عند بابك' }, image: 'promenade', items: { en: ['Direct pedestrian link to Makers Promenade', 'Corniche Al Reem, 1 km along the water', 'Boutique retail on the ground floor', 'Artisan bakery', 'Open-air cafés'], ar: ['وصلة مشاة مباشرة إلى ممشى ميكرز', 'كورنيش الريم بطول كيلومتر على البحر', 'متاجر مختارة في الطابق الأرضي', 'مخبز حرفي', 'مقاهٍ في الهواء الطلق'] } },
] as const

const NEARBY = [
  { place: { en: 'Downtown Abu Dhabi', ar: 'وسط مدينة أبوظبي' }, minutes: 20 },
  { place: { en: 'Louvre Abu Dhabi', ar: 'متحف اللوفر أبوظبي' }, minutes: 20 },
  { place: { en: 'Zayed National Museum', ar: 'متحف زايد الوطني' }, minutes: 20 },
  { place: { en: 'Guggenheim Abu Dhabi', ar: 'متحف غوغنهايم أبوظبي' }, minutes: 20 },
  { place: { en: 'Zayed International Airport', ar: 'مطار زايد الدولي' }, minutes: 30 },
  { place: { en: 'Al Maktoum International Airport', ar: 'مطار آل مكتوم الدولي' }, minutes: 50 },
]

const FAQS = [
  {
    q: { en: 'What is Marsa View Residences?', ar: 'ما هو مارسا فيو ريزيدنسز؟' },
    a: { en: 'A waterfront collection of 1 to 4-bedroom apartments by IMKAN in Makers District on Al Reem Island, Abu Dhabi. Its pixel architecture offers either larger interiors or oversized terraces in selected homes.', ar: 'مجموعة شقق على الواجهة البحرية من غرفة إلى 4 غرف نوم من إمكان في ميكرز ديستركت بجزيرة الريم في أبوظبي. تمنحك عمارة «بكسل» خيار مساحات داخلية أوسع أو شرفات كبيرة في وحدات مختارة.' },
  },
  {
    q: { en: 'What are the starting prices?', ar: 'ما هي الأسعار المبدئية؟' },
    a: { en: '1 bedroom from AED 1.75M, 2 bedrooms from AED 2.73M, 3 bedrooms from AED 4.49M and 4 bedrooms from AED 5.66M. Prices are indicative and subject to the developer’s confirmation.', ar: 'غرفة نوم من 1.75 مليون درهم، وغرفتان من 2.73 مليون، و3 غرف من 4.49 مليون، و4 غرف من 5.66 مليون درهم. الأسعار استرشادية وتخضع لتأكيد المطوّر.' },
  },
  {
    q: { en: 'What is the payment plan?', ar: 'ما هي خطة الدفع؟' },
    a: { en: '10% on booking, six instalments of 5% between June 2027 and July 2029, and the remaining 60% on completion.', ar: '10% عند الحجز، ثم ست دفعات بنسبة 5% بين يونيو 2027 ويوليو 2029، والـ60% المتبقية عند الإنجاز.' },
  },
  {
    q: { en: 'When will it be completed?', ar: 'متى يكتمل المشروع؟' },
    a: { en: 'Completion is scheduled for February 2030, subject to the developer’s confirmation.', ar: 'من المقرر إنجاز المشروع في فبراير 2030، مع مراعاة تأكيد المطوّر.' },
  },
  {
    q: { en: 'How big are the apartments?', ar: 'ما مساحات الشقق؟' },
    a: { en: 'There are 21 layouts. Built-up areas run from about 768 sq ft for a 1 bedroom to 2,669 sq ft for the largest 3 bedroom; the 4 bedroom is about 2,627 sq ft.', ar: 'هناك 21 تصميماً. تبدأ المساحة المبنية من نحو 768 قدماً مربعة لغرفة النوم الواحدة وتصل إلى 2,669 قدماً لأكبر شقة بثلاث غرف، فيما تبلغ شقة الأربع غرف نحو 2,627 قدماً مربعة.' },
  },
  {
    q: { en: 'Can non-UAE nationals buy here?', ar: 'هل يمكن لغير الإماراتيين التملك؟' },
    a: { en: 'Al Reem Island is one of Abu Dhabi’s designated investment zones, where non-UAE nationals can generally own freehold. Ownership terms are confirmed in the sale and purchase agreement.', ar: 'جزيرة الريم من مناطق الاستثمار المعتمدة في أبوظبي، حيث يمكن لغير الإماراتيين عموماً التملك الحر. وتُحدَّد شروط التملك في عقد البيع والشراء.' },
  },
  {
    q: { en: 'Where is Marsa View?', ar: 'أين يقع مارسا فيو؟' },
    a: { en: 'On Corniche Al Reem in Makers District, Al Reem Island: about 20 minutes to Downtown Abu Dhabi and 30 minutes to Zayed International Airport.', ar: 'على كورنيش الريم في ميكرز ديستركت بجزيرة الريم: نحو 20 دقيقة إلى وسط مدينة أبوظبي و30 دقيقة إلى مطار زايد الدولي.' },
  },
  {
    q: { en: 'How do I get the brochure and floor plans?', ar: 'كيف أحصل على الكتيّب والمخططات؟' },
    a: { en: 'Leave your number in the form on this page. A La Maison advisor will send the brochure and floor plans and confirm which homes are available.', ar: 'اترك رقمك في النموذج بهذه الصفحة، وسيرسل لك مستشار لا ميزون الكتيّب والمخططات ويؤكد الوحدات المتاحة.' },
  },
]

/* ── Run ────────────────────────────────────────────────── */

const pick = <T extends { en: unknown; ar: unknown }>(v: T, locale: 'en' | 'ar') => v[locale]

async function run() {
  assertSafeDatabase()
  const local = isLocalDatabase()
  // A remote database gets drafts unless MV_PUBLISH=yes says the permit and figures have been checked.
  const publish = local || process.env.MV_PUBLISH === 'yes'
  const status = publish ? 'published' : 'draft'
  const payload = await getPayload({ config })
  payload.logger.info(`Marsa View → ${local ? 'local' : 'REMOTE'} (${status}) from ${KIT}`)

  const tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, limit: 1 })).docs[0]
  if (!tenant) throw new Error('No lamaison tenant; run `pnpm seed` first.')
  const t = tenant.id
  const one = async (collection: 'areas' | 'developers', slug: string) => {
    const doc = (await payload.find({ collection, where: { and: [{ tenant: { equals: t } }, { slug: { equals: slug } }] }, limit: 1, depth: 0 })).docs[0]
    if (!doc) throw new Error(`No ${collection} "${slug}" in this tenant`)
    return doc.id
  }
  const area = await one('areas', 'al-reem-island')
  const developer = await one('developers', 'imkan')

  const textOnly = process.env.MV_TEXT_ONLY === 'yes'
  const media: Record<string, number | undefined> = {}
  const slides: number[] = []
  if (!textOnly) {
    for (const [k, img] of Object.entries(IMAGES)) media[k] = await upload(payload, t, img)
    for (const img of SLIDES) slides.push(await upload(payload, t, img))
  }
  const existing = (await payload.find({ collection: 'projects', where: { and: [{ tenant: { equals: t } }, { slug: { equals: SLUG } }] }, limit: 1, depth: 0, draft: true })).docs[0]
  const placeholder = textOnly && !existing
    ? (await payload.find({ collection: 'media', where: { and: [{ tenant: { equals: t } }, { filename: { like: 'project-placeholder' } }] }, sort: 'id', limit: 1, depth: 0 })).docs[0]?.id
    : undefined
  if (textOnly && !existing && !placeholder) throw new Error('Text-only run needs an existing project or the project-placeholder image; run once with images.')
  payload.logger.info(`  ${textOnly ? 'text only: no uploads' : 'with images'}${existing ? `, updating project #${existing.id}` : ', creating the project'}`)

  /* Project: English first, then the Arabic values on the same array rows. */
  type Rows = { units: string[]; plan: string[]; highlights: string[]; groups: string[]; nearby: string[]; faqs: string[] }
  const project = (locale: 'en' | 'ar', rows?: Rows) => ({
    ...(BROCHURE_LINK[locale] ? { brochureLink: BROCHURE_LINK[locale] } : {}),
    title: locale === 'en' ? 'Marsa View Residences' : 'مارسا فيو ريزيدنسز',
    summary:
      locale === 'en'
        ? 'Waterfront apartments of 1 to 4 bedrooms by IMKAN on Al Reem Island. From AED 1.75M, 10% on booking and 60% on completion in February 2030.'
        : 'شقق على الواجهة البحرية من غرفة إلى 4 غرف نوم من إمكان في جزيرة الريم. من 1.75 مليون درهم، 10% عند الحجز و60% عند الإنجاز في فبراير 2030.',
    address: locale === 'en' ? 'Makers District, Al Reem Island, Abu Dhabi' : 'ميكرز ديستركت، جزيرة الريم، أبوظبي',
    unitTypes: UNITS.map((u, i) => ({
      ...(rows ? { id: rows.units[i] } : {}),
      name: pick(u.name, locale),
      bedrooms: u.bedrooms,
      sizeFrom: u.sizeFrom,
      sizeTo: u.sizeTo,
      priceFrom: u.price,
      image: media[u.image],
      floorPlan: media[u.plan],
    })),
    paymentPlan: PLAN.map((m, i) => ({ ...(rows ? { id: rows.plan[i] } : {}), label: pick(m.label, locale), percent: m.percent, when: pick(m.when, locale) })),
    incentives: HIGHLIGHTS.map((m, i) => ({ ...(rows ? { id: rows.highlights[i] } : {}), figure: pick(m.figure, locale), label: pick(m.label, locale) })),
    amenityGroups: AMENITY_GROUPS.map((g, i) => ({
      ...(rows ? { id: rows.groups[i] } : {}),
      title: pick(g.title, locale),
      items: (pick(g.items, locale) as readonly string[]).join('\n'),
      image: media[g.image],
    })),
    nearby: NEARBY.map((n, i) => ({ ...(rows ? { id: rows.nearby[i] } : {}), place: pick(n.place, locale), minutes: n.minutes, mode: 'drive' as const })),
    faqs: FAQS.map((f, i) => ({ ...(rows ? { id: rows.faqs[i] } : {}), question: pick(f.q, locale), answer: pick(f.a, locale) })),
    ...(textOnly ? {} : { logo: media.logo }),
  })

  const shared = {
    tenant: t,
    slug: SLUG,
    developer,
    area,
    status: 'off-plan' as const,
    handover: '2030-02-01T00:00:00.000Z',
    permitNumber: '202673000299424',
    projectNumber: '202654000270091',
    priceFrom: 1_750_000,
    currency: 'AED' as const,
    sizeFrom: 768,
    sizeTo: 2669,
    bedroomsFrom: 1,
    bedroomsTo: 4,
    propertyTypes: ['apartment' as const],
    amenities: ['pool', 'gym', 'kids-play', 'retail', 'sea-view', 'jogging-track'] as const,
    ...(textOnly
      ? existing
        ? {}
        : { cover: placeholder }
      : { cover: media.hero, gallery: [media.living, media.bedroom, media.lobby, media.gardens] }),
    // The deep sea teal of the brochure cover.
    paint: '#14303c',
    _status: status,
  }

  const en = existing
    ? await payload.update({ collection: 'projects', id: existing.id, locale: 'en', data: { ...shared, ...project('en') } as never, context: ctx, draft: !publish })
    : await payload.create({ collection: 'projects', locale: 'en', data: { ...shared, ...project('en') } as never, context: ctx, draft: !publish })
  const ids = (rows: { id?: string | null }[] | null | undefined) => (rows ?? []).map((r) => r.id!)
  await payload.update({
    collection: 'projects',
    id: en.id,
    locale: 'ar',
    data: { _status: status, ...project('ar', { units: ids(en.unitTypes), plan: ids(en.paymentPlan), highlights: ids(en.incentives), groups: ids(en.amenityGroups), nearby: ids(en.nearby), faqs: ids(en.faqs) }) } as never,
    context: ctx,
    draft: !publish,
  })
  payload.logger.info(`  project ${SLUG} (#${en.id}) ${status}`)

  /* Campaign page. Its sections hold headings only; every figure comes from the project. */
  const copy = {
    en: {
      title: 'Marsa View Residences, Al Reem Island',
      meta: {
        title: 'Marsa View Al Reem Island by IMKAN | From AED 1.75M',
        description: 'Waterfront 1–4 bedroom apartments by IMKAN on Al Reem Island, from AED 1.75M. 10% on booking, 60% on completion. Get the brochure and floor plans.',
      },
      hero: 'Marsa View, *the sea in every room*',
      heroSub: 'Waterfront apartments of 1 to 4 bedrooms by IMKAN, on Corniche Al Reem. Wake to open water, and pay most of it only when the keys are yours.',
      offer: 'At a glance',
      units: 'Four sizes, *one view*',
      unitsIntro: 'Twenty-one layouts, from a 1-bedroom first home to a 4-bedroom family apartment. Choose a size to see inside it and its floor plan.',
      plan: 'Pay *60% on completion*',
      planIntro: 'Reserve with 10%, then six instalments of 5%. The largest share waits until February 2030.',
      planNote: 'Prices and payment terms are subject to confirmation by IMKAN.',
      amenities: 'Made for the *whole day*',
      gallery: 'Homes full of *light*',
      slider: 'See what *you wake up to*',
      sliderIntro: 'IMKAN’s renders of the towers, the pool and the promenade. Swipe or use the arrows.',
      location: 'Minutes from *everything that matters*',
      locationIntro: 'In Makers District on Al Reem Island, with Corniche Al Reem at the door and Saadiyat’s museums across the water.',
      faq: 'Questions, *answered*',
      form: 'Get the *Marsa View* brochure and price list',
      formIntro: 'Leave your number and an advisor will send the brochure and floor plans, and tell you which sea-facing homes are still available.',
      submit: 'Send me the brochure',
      success: 'Thank you. An advisor will be in touch shortly.',
    },
    ar: {
      title: 'مارسا فيو ريزيدنسز، جزيرة الريم',
      meta: {
        title: 'مارسا فيو في جزيرة الريم من إمكان | من 1.75 مليون درهم',
        description: 'شقق على الواجهة البحرية من غرفة إلى 4 غرف نوم من إمكان في جزيرة الريم، من 1.75 مليون درهم. 10% عند الحجز و60% عند الإنجاز. احصل على الكتيّب والمخططات.',
      },
      hero: 'مارسا فيو، *البحر في كل غرفة*',
      heroSub: 'شقق على الواجهة البحرية من غرفة إلى 4 غرف نوم من إمكان على كورنيش الريم. استيقظ على البحر المفتوح، وادفع الجزء الأكبر عند استلام مفاتيحك.',
      offer: 'باختصار',
      units: 'أربع مساحات، *وإطلالة واحدة*',
      unitsIntro: 'واحد وعشرون تصميماً، من شقة بغرفة نوم لبيتك الأول إلى شقة عائلية بأربع غرف. اختر المساحة لتشاهدها من الداخل مع مخططها.',
      plan: 'ادفع *60% عند الإنجاز*',
      planIntro: 'احجز بـ10%، ثم ست دفعات بنسبة 5%. أما الحصة الأكبر فعند فبراير 2030.',
      planNote: 'الأسعار وشروط الدفع تخضع لتأكيد شركة إمكان.',
      amenities: 'مصمَّم *ليومك كله*',
      gallery: 'منازل يغمرها *الضوء*',
      slider: 'شاهد ما *ستستيقظ عليه*',
      sliderIntro: 'تصوّرات إمكان للأبراج والمسبح والممشى. اسحب أو استخدم الأسهم.',
      location: 'دقائق من *كل ما يهمّك*',
      locationIntro: 'في ميكرز ديستركت بجزيرة الريم، وكورنيش الريم عند بابك، ومتاحف السعديات على الضفة المقابلة.',
      faq: 'أسئلة *وأجوبة*',
      form: 'احصل على كتيّب *مارسا فيو* وقائمة الأسعار',
      formIntro: 'اترك رقمك وسيرسل لك أحد مستشارينا الكتيّب والمخططات، ويخبرك بالوحدات المطلة على البحر التي لا تزال متاحة.',
      submit: 'أرسلوا لي الكتيّب',
      success: 'شكراً لك. سيتواصل معك أحد مستشارينا قريباً.',
    },
  }

  const gallery = [media.living, media.bedroom, media.lobby, media.gardens]
  const layout = (locale: 'en' | 'ar', ids?: string[]) => {
    const c = copy[locale]
    const blocks = [
      { blockType: 'projectHero', variant: 'full', heading: c.hero, subheading: c.heroSub },
      { blockType: 'incentives', heading: c.offer },
      { blockType: 'unitSchedule', variant: 'register', heading: c.units, intro: c.unitsIntro },
      { blockType: 'projectSlider', heading: c.slider, intro: c.sliderIntro, ...(slides.length ? { images: slides } : {}) },
      { blockType: 'paymentPlan', heading: c.plan, intro: c.planIntro, note: c.planNote },
      { blockType: 'amenityGroups', heading: c.amenities },
      { blockType: 'gallery', variant: 'slideshow', heading: c.gallery, images: gallery },
      { blockType: 'projectLocation', heading: c.location, intro: c.locationIntro, media: media.masterplan },
      { blockType: 'faq', variant: 'accordion', heading: c.faq, items: FAQS.map((f) => ({ question: f.q[locale], answer: f.a[locale] })) },
      { blockType: 'leadForm', variant: 'band', heading: c.form, intro: c.formIntro, intent: 'brochure', submitLabel: c.submit, successMessage: c.success, showWhatsApp: true },
    ]
    // Without uploads the gallery has nothing to show; the slider falls back to the project's own gallery.
    const kept = textOnly ? blocks.filter((b) => b.blockType !== 'gallery') : blocks
    return ids ? kept.map((b, i) => ({ ...b, id: ids[i] })) : kept
  }

  const pageData = (locale: 'en' | 'ar', ids?: string[]) => ({
    title: copy[locale].title,
    meta: { ...copy[locale].meta, ...(media.hero ? { image: media.hero } : {}) },
    layout: layout(locale, ids),
  })

  const existingPage = (await payload.find({ collection: 'pages', where: { and: [{ tenant: { equals: t } }, { slug: { equals: SLUG } }] }, limit: 1, depth: 0, draft: true })).docs[0]
  const pageShared = { tenant: t, slug: SLUG, template: 'campaign', project: en.id, _status: status }
  const pageEn = existingPage
    ? await payload.update({ collection: 'pages', id: existingPage.id, locale: 'en', data: { ...pageShared, ...pageData('en') } as never, context: ctx, draft: !publish })
    : await payload.create({ collection: 'pages', locale: 'en', data: { ...pageShared, ...pageData('en') } as never, context: ctx, draft: !publish })
  // The blocks field is not localized, so the Arabic pass re-sends the same rows (matched by id) with Arabic text in the localized fields.
  const blockIds = (pageEn.layout ?? []).map((b) => b.id!)
  const faqRow = (pageEn.layout ?? []).find((b) => b.blockType === 'faq') as { items?: { id?: string | null }[] } | undefined
  const arLayout = layout('ar', blockIds).map((b) =>
    b.blockType === 'faq' ? { ...b, items: (b as { items: { question: string; answer: string }[] }).items.map((it, i) => ({ ...it, id: faqRow?.items?.[i]?.id })) } : b,
  )
  await payload.update({
    collection: 'pages',
    id: pageEn.id,
    locale: 'ar',
    data: { _status: status, title: copy.ar.title, meta: { ...copy.ar.meta, ...(media.hero ? { image: media.hero } : {}) }, layout: arLayout } as never,
    context: ctx,
    draft: !publish,
  })
  payload.logger.info(`  page /${SLUG} (#${pageEn.id}) ${status}`)
  process.exit(0)
}

// `payload run` only waits for top-level await.
await run().catch((e) => {
  console.error(e)
  process.exit(1)
})
