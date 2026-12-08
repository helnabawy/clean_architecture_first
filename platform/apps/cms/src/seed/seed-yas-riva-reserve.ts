/**
 * Yas Riva Reserve (Aldar, Yas Island): the project and its campaign page, in
 * English and Arabic, from the developer's own launch kit.
 *
 *   YRR_ASSETS=<folder of the Aldar kit>   default ~/Downloads/Yas Riva Reserve
 *
 * Every figure comes from the developer's factsheet (EN and AR), issued with
 * ADREC advertising permit DMT/REDA/OUT/2026/8773. Areas are converted from
 * square metres to square feet, the unit the platform stores.
 *
 * The floor plans are rendered from the kit's PDFs into
 * data/yas-riva-reserve-assets/ (gitignored) before this runs:
 *   pdftoppm -r 110 -png -f <page> -l <page> <pdf> data/yas-riva-reserve-assets/plan-<type> -singlefile
 *
 * Re-runnable: the project and page are matched by slug and updated, and
 * uploads named yrr-* are reused. Locally both are published; against any other
 * database (which also needs ALLOW_REMOTE_DB=true) they stay drafts for an
 * editor to check and publish, unless YRR_PUBLISH=yes. YRR_TEXT_ONLY=yes skips
 * every upload and keeps the images the project already has.
 *
 * Run with `pnpm seed:yas-riva-reserve`.
 */
import { existsSync } from 'fs'
import { readFile } from 'fs/promises'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { assertSafeDatabase, isLocalDatabase } from '@/lib/env'

const ctx = { disableRevalidate: true }
const SLUG = 'yas-riva-reserve'
const KIT = process.env.YRR_ASSETS ?? path.join(os.homedir(), 'Downloads', 'Yas Riva Reserve')
const PLANS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'yas-riva-reserve-assets')
const CGI = path.join(KIT, 'Yas Riva Reserve_CGIs')

type L = { en: string; ar: string }
const sqft = (sqm: number) => Math.round(sqm * 10.7639)

/* ── Images ─────────────────────────────────────────────── */

/** `hq` renders go full-bleed in the image slider, so they keep 3,840px at higher quality and carry a caption. */
type Img = { key: string; file: string; alt: L; logo?: boolean; hq?: boolean; caption?: L }

const IMAGES = {
  // The kit's "Exterior CGIs" folder carries a DRAFT watermark; the villa folders hold the finals.
  hero: { key: 'hero-canal', file: path.join(CGI, 'Waterfront Villas', 'ALDAR_BAGWaterfront01_CGI10-Waterfront 6BD_04a.jpg'), alt: { en: 'A six-bedroom Yas Riva Reserve villa and its pool above the canal', ar: 'فيلا بست غرف نوم في ياس ريفا رزيرف ومسبحها المطل على القناة' } },
  inland4: { key: 'inland-4br', file: path.join(CGI, 'Yas Riva Reserve_Inland Villas', '4 BR Inland Front.jpg'), alt: { en: 'Front of the four-bedroom inland villa', ar: 'واجهة الفيلا الداخلية بأربع غرف نوم' } },
  inland5: { key: 'inland-5br', file: path.join(CGI, 'Yas Riva Reserve_Inland Villas', '5 BR Inland Front.jpg'), alt: { en: 'Front of the five-bedroom inland villa', ar: 'واجهة الفيلا الداخلية بخمس غرف نوم' } },
  inland6: { key: 'inland-6br', file: path.join(CGI, 'Yas Riva Reserve_Inland Villas', '6 BR Inland Front.jpg'), alt: { en: 'Front of the six-bedroom inland villa', ar: 'واجهة الفيلا الداخلية بست غرف نوم' } },
  water5: { key: 'waterfront-5br', file: path.join(CGI, 'Waterfront Villas', 'ALDAR_BAGWaterfront01_CGI08-Waterfront 5BD_04a.jpg'), alt: { en: 'The five-bedroom waterfront villa seen from the canal', ar: 'الفيلا بخمس غرف نوم على الواجهة المائية كما تبدو من القناة' } },
  water6: { key: 'waterfront-6br-front', file: path.join(CGI, 'Waterfront Villas', 'ALDAR_BAGWaterfront01_CGI09-Waterfront 6BD_04.jpg'), alt: { en: 'Street front of the six-bedroom waterfront villa', ar: 'الواجهة الأمامية لفيلا الواجهة المائية بست غرف نوم' } },
  park: { key: 'linear-park', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI22_01.jpg'), alt: { en: 'A shaded path through the community park between the villas', ar: 'ممر مظلل في حديقة المجتمع بين الفلل' } },
  clubhouse: { key: 'clubhouse', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI23_01.jpg'), alt: { en: 'The clubhouse and its outdoor pool', ar: 'النادي الاجتماعي ومسبحه الخارجي' } },
  garden: { key: 'hobby-garden', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI12_01.jpg'), alt: { en: 'Residents planting in the hobby garden', ar: 'سكان يزرعون في حديقة الهوايات' } },
  canal: { key: 'canal-deck', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI22_02.jpg'), alt: { en: 'The lawn and viewing deck on the canal', ar: 'المساحة العشبية والمنصة المطلة على القناة' } },
  retail: { key: 'retail', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI16_02.jpg'), alt: { en: 'The community retail building', ar: 'مبنى المتاجر في المجتمع' } },
  mosque: { key: 'mosque', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI17_03.jpg'), alt: { en: 'The entrance to the Jamee’ mosque', ar: 'مدخل المسجد الجامع' } },
  courtyard: { key: 'courtyard', file: path.join(CGI, 'Yas Riva Reserve_Community CGIs', 'BCF_CC_Courtyard Day 2.png'), alt: { en: 'The clubhouse courtyard lounge under its canopy', ar: 'صالة الفناء في النادي الاجتماعي تحت المظلة' } },
  gym: { key: 'gym', file: path.join(CGI, 'Yas Riva Reserve_Community CGIs', 'BCF_CC_Interior_Gym.png'), alt: { en: 'The clubhouse gym overlooking the pool', ar: 'صالة اللياقة البدنية في النادي المطلة على المسبح' } },
  kidsPool: { key: 'kids-pool', file: path.join(CGI, 'Yas Riva Reserve_Community CGIs', 'BCF_CC_Kids Pool.png'), alt: { en: 'The children’s pool at the clubhouse', ar: 'مسبح الأطفال في النادي الاجتماعي' } },
  library: { key: 'library', file: path.join(CGI, 'Yas Riva Reserve_Community CGIs', 'Library.png'), alt: { en: 'The library and study lounge', ar: 'المكتبة وصالة المطالعة' } },
  aerial: { key: 'aerial', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI11_01.jpg'), alt: { en: 'Families walking through the community gardens', ar: 'عائلات تتنزه في حدائق المجتمع' } },
  masterplan: { key: 'masterplan', file: path.join(CGI, 'Yas Riva Reserve_Masterplan & Open Spaces', 'Masterplan.jpg'), alt: { en: 'Aerial masterplan of Yas Riva Reserve on the Yas Island canal, with Yas Marina Circuit beyond', ar: 'المخطط العام لياس ريفا رزيرف على قناة جزيرة ياس، وحلبة ياس مارينا في الخلفية' } },
  logoEn: { key: 'logo-en', file: path.join(KIT, 'Yas Riva Reserve_Branding', 'Yas Riva Reserve_LOGOS', 'PNG', 'YRR EN.png'), alt: { en: 'Yas Riva Reserve', ar: 'ياس ريفا رزيرف' }, logo: true },
  logoAr: { key: 'logo-ar', file: path.join(KIT, 'Yas Riva Reserve_Branding', 'Yas Riva Reserve_LOGOS', 'PNG', 'YRR AR.png'), alt: { en: 'Yas Riva Reserve', ar: 'ياس ريفا رزيرف' }, logo: true },
  plan4: { key: 'plan-inland-4br', file: path.join(PLANS, 'plan-inland-4br.png'), alt: { en: 'Ground and first floor plans of the four-bedroom inland villa', ar: 'مخطط الطابقين الأرضي والأول للفيلا الداخلية بأربع غرف نوم' } },
  plan5: { key: 'plan-inland-5br', file: path.join(PLANS, 'plan-inland-5br.png'), alt: { en: 'Ground and first floor plans of the five-bedroom inland villa', ar: 'مخطط الطابقين الأرضي والأول للفيلا الداخلية بخمس غرف نوم' } },
  plan6: { key: 'plan-inland-6br', file: path.join(PLANS, 'plan-inland-6br.png'), alt: { en: 'Ground and first floor plans of the six-bedroom inland villa', ar: 'مخطط الطابقين الأرضي والأول للفيلا الداخلية بست غرف نوم' } },
  planW5: { key: 'plan-waterfront-5br', file: path.join(PLANS, 'plan-waterfront-5br.png'), alt: { en: 'Ground and first floor plans of the five-bedroom waterfront villa', ar: 'مخطط الطابقين الأرضي والأول لفيلا الواجهة المائية بخمس غرف نوم' } },
  planW6: { key: 'plan-waterfront-6br', file: path.join(PLANS, 'plan-waterfront-6br.png'), alt: { en: 'Ground and first floor plans of the six-bedroom waterfront villa', ar: 'مخطط الطابقين الأرضي والأول لفيلا الواجهة المائية بست غرف نوم' } },
} satisfies Record<string, Img>

const SLIDES: Img[] = [
  { key: 'hq-canal-6br', file: path.join(CGI, 'Waterfront Villas', 'ALDAR_BAGWaterfront01_CGI10-Waterfront 6BD_04a.jpg'), alt: IMAGES.hero.alt, caption: { en: 'Six-bedroom waterfront villa, with its pool above the canal', ar: 'فيلا بست غرف نوم على الواجهة المائية ومسبحها المطل على القناة' } },
  { key: 'hq-canal-5br', file: path.join(CGI, 'Waterfront Villas', 'ALDAR_BAGWaterfront01_CGI08-Waterfront 5BD_04a.jpg'), alt: IMAGES.water5.alt, caption: { en: 'Five-bedroom waterfront villas along the canal', ar: 'فلل بخمس غرف نوم على الواجهة المائية على امتداد القناة' } },
  { key: 'hq-inland-6br-garden', file: path.join(CGI, 'Yas Riva Reserve_Inland Villas', '6 BR Inland Rear.jpg'), alt: { en: 'The garden and pool behind a six-bedroom inland villa', ar: 'الحديقة والمسبح خلف فيلا داخلية بست غرف نوم' }, caption: { en: 'Garden and pool of a six-bedroom inland villa', ar: 'حديقة ومسبح فيلا داخلية بست غرف نوم' } },
  { key: 'hq-clubhouse-pool', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI23_01.jpg'), alt: IMAGES.clubhouse.alt, caption: { en: 'The clubhouse and its outdoor pools', ar: 'النادي الاجتماعي ومسابحه الخارجية' } },
  { key: 'hq-courtyard-night', file: path.join(CGI, 'Yas Riva Reserve_Community CGIs', 'BCF_CC_Courtyard Night 2.png'), alt: { en: 'The clubhouse courtyard lounge lit at night', ar: 'صالة فناء النادي الاجتماعي مضاءة ليلاً' }, caption: { en: 'The clubhouse courtyard at night', ar: 'فناء النادي الاجتماعي ليلاً' } },
  { key: 'hq-canal-path', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI22_02.jpg'), alt: { en: 'A shaded garden path running along the canal', ar: 'ممر مظلل في الحديقة على امتداد القناة' }, caption: { en: 'Gardens along the canal', ar: 'حدائق على امتداد القناة' } },
  { key: 'hq-linear-park', file: path.join(CGI, 'Yas Riva Reserve_Masterplan & Open Spaces', 'Linear Parks.jpg'), alt: { en: 'A family walking through the linear park between the villas', ar: 'عائلة تتنزه في الحديقة الممتدة بين الفلل' }, caption: { en: 'Linear parks and water features between the villas', ar: 'حدائق ممتدة ومعالم مائية بين الفلل' } },
  { key: 'hq-entrance', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI21_01.jpg'), alt: { en: 'The gated entrance to Yas Riva Reserve', ar: 'المدخل المسوّر لياس ريفا رزيرف' }, caption: { en: 'The gated community entrance', ar: 'مدخل المجتمع المسوّر' } },
  { key: 'hq-aerial-dusk', file: path.join(CGI, 'Yas Riva Reserve_CGIs', 'ALDAR_BAGWaterfront01_CGI19_01.jpg'), alt: { en: 'Aerial view of Yas Riva Reserve on the Yas Island canal at sunset', ar: 'منظر جوي لياس ريفا رزيرف على قناة جزيرة ياس عند الغروب' }, caption: { en: 'Yas Riva Reserve on the Yas Island canal at sunset', ar: 'ياس ريفا رزيرف على قناة جزيرة ياس عند الغروب' } },
].map((s) => ({ ...s, hq: true }))

/* The factsheets as Google Drive direct downloads, one per language, so the brochure works even on a text-only run. */
const BROCHURE_LINK = {
  en: 'https://drive.google.com/uc?export=download&id=1lo-FZQ6t_LiAQIrvpqQq4RdtkdwFNqkg',
  ar: 'https://drive.google.com/uc?export=download&id=1yf437LRX1QdhHFyn1R0XpC2Cm6qnSBFd',
}
const BROCHURE = { key: 'factsheet', file: path.join(KIT, 'Yas Riva Reserve_Factsheet', 'Yas Riva Reserve_EN Factsheet.pdf'), alt: { en: 'Yas Riva Reserve factsheet (PDF)', ar: 'نشرة ياس ريفا رزيرف (PDF)' } }

async function upload(payload: Payload, tenant: number, img: Img, pdf = false): Promise<number> {
  const name = `yrr-${img.key}.${pdf ? 'pdf' : img.logo ? 'png' : 'webp'}`
  const found = await payload.find({ collection: 'media', where: { and: [{ tenant: { equals: tenant } }, { filename: { like: `yrr-${img.key}` } }] }, limit: 1, depth: 0 })
  if (found.docs[0]) return found.docs[0].id
  if (!existsSync(img.file)) throw new Error(`Missing asset ${img.file}`)
  const source = await readFile(img.file)
  // The kit's renders are 5,000–10,000px; 2,400px keeps the wide size sharp on retina.
  // The wordmark is black on transparent: invert it to white for the project's navy ground.
  const data = pdf
    ? source
    : img.logo
      ? await sharp(source).resize({ width: 1200 }).negate({ alpha: false }).png().toBuffer()
      : img.hq
        ? await sharp(source).resize({ width: 3840, withoutEnlargement: true }).webp({ quality: 90 }).toBuffer()
        : await sharp(source).resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer()
  const mimetype = pdf ? 'application/pdf' : img.logo ? 'image/png' : 'image/webp'
  const doc = await payload.create({
    collection: 'media',
    locale: 'en',
    data: { alt: img.alt.en, caption: img.caption?.en, tenant },
    file: { data, mimetype, name, size: data.length },
    context: ctx,
  })
  await payload.update({ collection: 'media', id: doc.id, locale: 'ar', data: { alt: img.alt.ar, caption: img.caption?.ar }, context: ctx })
  payload.logger.info(`  uploaded ${name}`)
  return doc.id
}

/* ── Project facts (developer factsheet) ────────────────── */

const UNITS = [
  { name: { en: 'Inland villa, 4 bedrooms', ar: 'فيلا داخلية، 4 غرف نوم' }, category: { en: 'Inland villas', ar: 'الفلل الداخلية' }, bedrooms: 4, sqm: 437, plotSqm: 711, units: 96, price: 7_900_000, image: 'inland4', plan: 'plan4' },
  { name: { en: 'Inland villa, 5 bedrooms', ar: 'فيلا داخلية، 5 غرف نوم' }, category: { en: 'Inland villas', ar: 'الفلل الداخلية' }, bedrooms: 5, sqm: 482, plotSqm: 828, units: 116, price: 9_300_000, image: 'inland5', plan: 'plan5' },
  { name: { en: 'Inland villa, 6 bedrooms', ar: 'فيلا داخلية، 6 غرف نوم' }, category: { en: 'Inland villas', ar: 'الفلل الداخلية' }, bedrooms: 6, sqm: 538, plotSqm: 936, units: 35, price: 10_500_000, image: 'inland6', plan: 'plan6' },
  { name: { en: 'Waterfront villa, 5 bedrooms', ar: 'فيلا على الواجهة المائية، 5 غرف نوم' }, category: { en: 'Waterfront villas', ar: 'فلل الواجهة المائية' }, bedrooms: 5, sqm: 552, plotSqm: 802, units: 17, price: 13_300_000, image: 'water5', plan: 'planW5' },
  { name: { en: 'Waterfront villa, 6 bedrooms', ar: 'فيلا على الواجهة المائية، 6 غرف نوم' }, category: { en: 'Waterfront villas', ar: 'فلل الواجهة المائية' }, bedrooms: 6, sqm: 609, plotSqm: 1294, units: 28, price: 14_500_000, image: 'water6', plan: 'planW6' },
] as const

const PLAN = [
  { label: { en: 'Down payment', ar: 'الدفعة الأولى' }, percent: 5, when: { en: 'Now, on booking', ar: 'الآن، عند الحجز' } },
  { label: { en: 'During construction', ar: 'خلال الإنشاء' }, percent: 25, when: { en: '5% every 5 months for 25 months', ar: '5% كل 5 أشهر لمدة 25 شهراً' } },
  { label: { en: 'Construction milestones', ar: 'مراحل الإنشاء' }, percent: 20, when: { en: 'Two payments of 10%', ar: 'دفعتان بنسبة 10% لكل منهما' } },
  { label: { en: 'On handover', ar: 'عند التسليم' }, percent: 50, when: { en: 'When the keys are handed over', ar: 'عند تسليم المفاتيح' } },
]

const INCENTIVES = [
  { figure: { en: '5 years', ar: '5 سنوات' }, label: { en: 'service-charge waiver', ar: 'إعفاء من رسوم الخدمة' } },
  { figure: { en: '2%', ar: '2%' }, label: { en: 'Abu Dhabi Municipality fee waiver', ar: 'إعفاء من رسوم بلدية أبوظبي' } },
  { figure: { en: 'No', ar: 'لا' }, label: { en: 'mortgage pre-approval required', ar: 'تُشترط موافقة مسبقة على التمويل العقاري' } },
]

const AMENITY_GROUPS = [
  { title: { en: 'Community-wide', ar: 'في أنحاء المجتمع' }, image: 'park', items: { en: ['Cycling tracks', 'Jogging tracks'], ar: ['مسارات للدراجات الهوائية', 'مسارات للجري'] } },
  { title: { en: 'The clubhouse', ar: 'النادي الاجتماعي' }, image: 'clubhouse', items: { en: ['Indoor fitness area', 'Yoga studio', 'Indoor and outdoor kids’ play areas', 'Library and study lounge', 'Indoor games room', 'Outdoor pools for adults and children'], ar: ['صالة لياقة بدنية داخلية', 'استوديو يوغا', 'مناطق لعب داخلية وخارجية للأطفال', 'مكتبة وصالة للمطالعة والدراسة', 'غرفة ألعاب داخلية', 'مسابح خارجية للكبار والأطفال'] } },
  { title: { en: 'Landscape', ar: 'المساحات الخارجية' }, image: 'garden', items: { en: ['Neighbourhood park', 'Secluded gardens', 'Green spines', 'Hobby garden', 'Picnic areas', 'Water feature'], ar: ['حديقة المجتمع', 'حدائق الخصوصية', 'ممرات خضراء', 'حديقة لممارسة الهوايات', 'مناطق للتنزه وتناول الطعام في الهواء الطلق', 'معلم مائي'] } },
  { title: { en: 'Outdoor amenities', ar: 'المرافق الخارجية' }, image: 'canal', items: { en: ['Canal viewing deck', 'Multipurpose lawn', 'Meditation area', 'Outdoor fitness area', 'Padel courts', 'Outdoor table tennis', 'Kids’ play areas', 'Splash pads', 'Sand playground', 'Climbing zone', 'Relaxation spaces'], ar: ['منصة بإطلالة على القناة المائية', 'مساحة عشبية متعددة الاستخدامات', 'منطقة للتأمل', 'منطقة لياقة بدنية في الهواء الطلق', 'ملاعب بادل', 'تنس الطاولة في الهواء الطلق', 'مناطق لعب للأطفال', 'مناطق ألعاب مائية', 'منطقة لعب رملية', 'منطقة للتسلق', 'مساحات للاسترخاء'] } },
  { title: { en: 'Convenience and lifestyle', ar: 'خدمات لراحتك وأسلوب حياتك' }, image: 'retail', items: { en: ['Mini mart', 'Women’s nail salon', 'Men’s barber shop', 'Café', 'Pharmacy', 'Laundry'], ar: ['متجر للاحتياجات اليومية', 'صالون للعناية بالأظافر للسيدات', 'صالون حلاقة للرجال', 'مقهى', 'صيدلية', 'مغسلة ملابس'] } },
  { title: { en: 'Jamee’ mosque', ar: 'المسجد الجامع' }, image: 'mosque', items: { en: [], ar: [] } },
] as const

const FAQS = [
  {
    q: { en: 'What is Yas Riva Reserve?', ar: 'ما هو ياس ريفا رزيرف؟' },
    a: { en: 'A gated community of 292 four- to six-bedroom villas by Aldar on Yas Island, Abu Dhabi: 247 inland villas and 45 on the canal, with a clubhouse, gardens, a mosque and community retail.', ar: 'مجتمع مسوّر من الدار في جزيرة ياس بأبوظبي يضم 292 فيلا من 4 إلى 6 غرف نوم: 247 فيلا داخلية و45 فيلا على القناة، مع نادٍ اجتماعي وحدائق ومسجد ومتاجر.' },
  },
  {
    q: { en: 'How much are the villas?', ar: 'كم أسعار الفلل؟' },
    a: { en: 'Inland villas start from AED 7.9M (4 bedrooms), AED 9.3M (5) and AED 10.5M (6). Waterfront villas start from AED 13.3M (5 bedrooms) and AED 14.5M (6).', ar: 'تبدأ أسعار الفلل الداخلية من 7.9 مليون درهم (4 غرف نوم) و9.3 مليون (5) و10.5 مليون (6). وتبدأ فلل الواجهة المائية من 13.3 مليون درهم (5 غرف نوم) و14.5 مليون (6).' },
  },
  {
    q: { en: 'What is the payment plan?', ar: 'ما هي خطة الدفع؟' },
    a: { en: '5% now, then 5% every 5 months for 25 months, then two payments of 10%, and the remaining 50% on handover.', ar: '5% الآن، ثم 5% كل 5 أشهر لمدة 25 شهراً، ثم دفعتان بنسبة 10%، و50% المتبقية عند التسليم.' },
  },
  {
    q: { en: 'Are there any launch incentives?', ar: 'هل هناك حوافز عند الإطلاق؟' },
    a: { en: 'Aldar is waiving service charges for 5 years and the 2% Abu Dhabi Municipality fee, and no mortgage pre-approval is required to buy.', ar: 'تعفي الدار المشترين من رسوم الخدمة لمدة 5 سنوات ومن رسوم بلدية أبوظبي البالغة 2%، ولا تُشترط موافقة مسبقة على التمويل العقاري للشراء.' },
  },
  {
    q: { en: 'How big are the villas and plots?', ar: 'ما مساحات الفلل والأراضي؟' },
    a: { en: 'Average built-up areas run from 437 sqm (about 4,700 sq ft) for a 4-bedroom inland villa to 609 sqm (about 6,550 sq ft) for a 6-bedroom waterfront villa, on average plots of 711 to 1,294 sqm.', ar: 'يتراوح متوسط المساحة المبنية من 437 متراً مربعاً للفيلا الداخلية بأربع غرف نوم إلى 609 أمتار مربعة لفيلا الواجهة المائية بست غرف نوم، على أراضٍ يتراوح متوسط مساحتها بين 711 و1,294 متراً مربعاً.' },
  },
  {
    q: { en: 'Can I buy from outside the UAE?', ar: 'هل يمكنني الشراء من خارج الإمارات؟' },
    a: { en: 'Yes. Yas Island is a freehold area open to all nationalities. A La Maison advisor can take you through the units, the payment plan and the paperwork by WhatsApp or video call.', ar: 'نعم. جزيرة ياس منطقة تملك حر متاحة لجميع الجنسيات، ويمكن لمستشار لا ميزون أن يشرح لك الوحدات وخطة الدفع والإجراءات عبر واتساب أو مكالمة فيديو.' },
  },
]

/* ── Run ────────────────────────────────────────────────── */

const pick = <T extends { en: unknown; ar: unknown }>(v: T, locale: 'en' | 'ar') => v[locale]

async function run() {
  assertSafeDatabase()
  const local = isLocalDatabase()
  // A remote database gets drafts unless YRR_PUBLISH=yes says the permit and dates have been checked.
  const publish = local || process.env.YRR_PUBLISH === 'yes'
  const status = publish ? 'published' : 'draft'
  const payload = await getPayload({ config })
  payload.logger.info(`Yas Riva Reserve → ${local ? 'local' : 'REMOTE'} (${status}) from ${KIT}`)

  const tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, limit: 1 })).docs[0]
  if (!tenant) throw new Error('No lamaison tenant; run `pnpm seed` first.')
  const t = tenant.id
  const one = async (collection: 'areas' | 'developers', slug: string) => {
    const doc = (await payload.find({ collection, where: { and: [{ tenant: { equals: t } }, { slug: { equals: slug } }] }, limit: 1, depth: 0 })).docs[0]
    if (!doc) throw new Error(`No ${collection} "${slug}" in this tenant`)
    return doc.id
  }
  const area = await one('areas', 'yas-island')
  const developer = await one('developers', 'aldar')

  // YRR_TEXT_ONLY=yes writes the facts and copy only: nothing is uploaded, and the
  // project keeps whatever cover, gallery and brochure it already has.
  const textOnly = process.env.YRR_TEXT_ONLY === 'yes'
  const media: Record<string, number | undefined> = {}
  let brochure: number | undefined
  const slides: number[] = []
  if (!textOnly) {
    for (const [k, img] of Object.entries(IMAGES)) media[k] = await upload(payload, t, img)
    brochure = await upload(payload, t, BROCHURE, true)
    for (const img of SLIDES) slides.push(await upload(payload, t, img))
  }
  const existing = (await payload.find({ collection: 'projects', where: { and: [{ tenant: { equals: t } }, { slug: { equals: SLUG } }] }, limit: 1, depth: 0, draft: true })).docs[0]
  /* A text-only run needs a cover only when it creates the project; the shared placeholder the import made will do. */
  const placeholder = textOnly && !existing
    ? (await payload.find({ collection: 'media', where: { and: [{ tenant: { equals: t } }, { filename: { like: 'project-placeholder' } }] }, sort: 'id', limit: 1, depth: 0 })).docs[0]?.id
    : undefined
  if (textOnly && !existing && !placeholder) throw new Error('Text-only run needs an existing project or the project-placeholder image; run once with images.')
  payload.logger.info(`  ${textOnly ? 'text only: no uploads' : 'with images'}${existing ? `, updating project #${existing.id}` : ', creating the project'}`)

  /* Project: English first, then the Arabic values on the same array rows. */
  const project = (locale: 'en' | 'ar', rows?: { units: string[]; plan: string[]; incentives: string[]; groups: string[]; faqs: string[] }) => ({
    brochureLink: BROCHURE_LINK[locale],
    title: locale === 'en' ? 'Yas Riva Reserve' : 'ياس ريفا رزيرف',
    summary:
      locale === 'en'
        ? 'Yas Riva Reserve is a gated collection of 292 four- to six-bedroom villas by Aldar on Yas Island, 45 of them on the canal. From AED 7.9M, with 50% due on handover and a 5-year service-charge waiver.'
        : 'ياس ريفا رزيرف مجموعة مسوّرة من 292 فيلا من 4 إلى 6 غرف نوم من الدار في جزيرة ياس، منها 45 فيلا على القناة. تبدأ الأسعار من 7.9 مليون درهم، مع دفع 50% عند التسليم وإعفاء من رسوم الخدمة لمدة 5 سنوات.',
    address: locale === 'en' ? 'Yas Island, Abu Dhabi' : 'جزيرة ياس، أبوظبي',
    unitTypes: UNITS.map((u, i) => ({
      ...(rows ? { id: rows.units[i] } : {}),
      name: pick(u.name, locale),
      category: pick(u.category, locale),
      bedrooms: u.bedrooms,
      sizeFrom: sqft(u.sqm),
      plotSize: sqft(u.plotSqm),
      totalUnits: u.units,
      priceFrom: u.price,
      image: media[u.image],
      floorPlan: media[u.plan],
    })),
    paymentPlan: PLAN.map((m, i) => ({ ...(rows ? { id: rows.plan[i] } : {}), label: pick(m.label, locale), percent: m.percent, when: pick(m.when, locale) })),
    incentives: INCENTIVES.map((m, i) => ({ ...(rows ? { id: rows.incentives[i] } : {}), figure: pick(m.figure, locale), label: pick(m.label, locale) })),
    amenityGroups: AMENITY_GROUPS.map((g, i) => ({
      ...(rows ? { id: rows.groups[i] } : {}),
      title: pick(g.title, locale),
      items: (pick(g.items, locale) as readonly string[]).join('\n'),
      image: media[g.image],
    })),
    faqs: FAQS.map((f, i) => ({ ...(rows ? { id: rows.faqs[i] } : {}), question: pick(f.q, locale), answer: pick(f.a, locale) })),
    ...(textOnly ? {} : { logo: media[locale === 'en' ? 'logoEn' : 'logoAr'] }),
  })

  const shared = {
    tenant: t,
    slug: SLUG,
    developer,
    area,
    status: 'off-plan' as const,
    // Not on the factsheet: the listing at abu-dhabi.realestate gives Q3 2030 and project no. 20240000268328. Confirm both before publishing.
    handover: '2030-07-01T00:00:00.000Z',
    permitNumber: '20240000268328',
    priceFrom: 7_900_000,
    currency: 'AED' as const,
    sizeFrom: sqft(437),
    sizeTo: sqft(609),
    bedroomsFrom: 4,
    bedroomsTo: 6,
    propertyTypes: ['villa' as const],
    amenities: ['pool', 'gym', 'parks', 'kids-play', 'retail', 'clubhouse', 'jogging-track', 'mosque-nearby'] as const,
    ...(textOnly
      ? existing
        ? {}
        : { cover: placeholder }
      : {
          cover: media.hero,
          gallery: [media.courtyard, media.gym, media.kidsPool, media.library, media.aerial, media.canal],
          brochure,
        }),
    paint: '#0a193d',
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
    data: { _status: status, ...project('ar', { units: ids(en.unitTypes), plan: ids(en.paymentPlan), incentives: ids(en.incentives), groups: ids(en.amenityGroups), faqs: ids(en.faqs) }) } as never,
    context: ctx,
    draft: !publish,
  })
  payload.logger.info(`  project ${SLUG} (#${en.id}) ${status}`)

  /* Campaign page. Its sections hold headings only; every figure comes from the project. */
  const copy = {
    en: {
      title: 'Yas Riva Reserve: villas on Yas Island',
      meta: {
        title: 'Yas Riva Reserve Villas on Yas Island by Aldar | From AED 7.9M',
        description: '4–6 bedroom inland and waterfront villas by Aldar on Yas Island, from AED 7.9M. 50% on handover, 5-year service-charge waiver. Get the brochure and floor plans.',
      },
      hero: 'Yas Riva Reserve, *villas on Yas Island*',
      heroSub: 'There is a side of Yas few get to see. A private collection of 4 to 6-bedroom villas, close to everything the island offers and away from everyone.',
      offer: 'Launch offer',
      units: 'Five villas, *two settings*',
      unitsIntro: 'Inland villas on green spines and gardens, or waterfront villas with the canal at the end of the garden. Choose one to see it and its floor plan.',
      plan: 'Pay *half on handover*',
      planIntro: 'Half the price is paid over construction, half when you take the keys.',
      planNote: 'No mortgage pre-approval is required.',
      amenities: 'Life on the *private side of Yas*',
      gallery: 'Inside the *clubhouse*',
      slider: 'See it *for yourself*',
      sliderIntro: 'Aldar’s renders of the villas, the clubhouse and the canal. Swipe or use the arrows.',
      location: 'Close to the *best of Yas*',
      locationIntro: 'On the Yas Island canal, close to Yas Mall, Ferrari World, Yas Marina Circuit and the island’s beaches.',
      faq: 'Questions, *answered*',
      form: 'Get the *Yas Riva Reserve* brochure',
      formIntro: 'Leave your number and an advisor will send the brochure and floor plans, and talk you through availability, the payment plan and handover.',
      submit: 'Send me the brochure',
      success: 'Thank you. An advisor will be in touch shortly.',
    },
    ar: {
      title: 'ياس ريفا رزيرف: فلل في جزيرة ياس',
      meta: {
        title: 'فلل ياس ريفا رزيرف في جزيرة ياس من الدار | تبدأ من 7.9 مليون درهم',
        description: 'فلل داخلية وعلى الواجهة المائية من 4 إلى 6 غرف نوم من الدار في جزيرة ياس، تبدأ من 7.9 مليون درهم. 50% عند التسليم وإعفاء من رسوم الخدمة لمدة 5 سنوات. احصل على الكتيّب والمخططات.',
      },
      hero: 'ياس ريفا رزيرف، *فلل في جزيرة ياس*',
      heroSub: 'ثمّة وجه آخر لجزيرة ياس لا يعرفه إلا القليلون. مجموعة حصرية من الفلل من 4 إلى 6 غرف نوم، على مقربة من كل ما تقدّمه ياس، في عالم هادئ تنعم فيه بالخصوصية.',
      offer: 'عرض الإطلاق',
      units: 'خمس فلل، *وموقعان*',
      unitsIntro: 'فلل داخلية بين الممرات الخضراء والحدائق، أو فلل على الواجهة المائية تمتد حدائقها حتى القناة. اختر فيلا لتشاهدها مع مخططها.',
      plan: 'ادفع *النصف عند التسليم*',
      planIntro: 'يُدفع نصف السعر خلال الإنشاء، والنصف الآخر عند استلام المفاتيح.',
      planNote: 'لا تُشترط موافقة مسبقة على التمويل العقاري.',
      amenities: 'الحياة في *الجانب الخاص من ياس*',
      gallery: 'داخل *النادي الاجتماعي*',
      slider: 'شاهدها *بنفسك*',
      sliderIntro: 'تصوّرات الدار للفلل والنادي الاجتماعي والقناة. اسحب أو استخدم الأسهم.',
      location: 'بالقرب من *أروع وجهات ياس*',
      locationIntro: 'على قناة جزيرة ياس، بالقرب من ياس مول وعالم فيراري وحلبة ياس مارينا وشواطئ الجزيرة.',
      faq: 'أسئلة *وأجوبة*',
      form: 'احصل على كتيّب *ياس ريفا رزيرف*',
      formIntro: 'اترك رقمك وسيرسل لك أحد مستشارينا الكتيّب والمخططات، ويشرح لك التوفر وخطة الدفع وموعد التسليم.',
      submit: 'أرسلوا لي الكتيّب',
      success: 'شكراً لك. سيتواصل معك أحد مستشارينا قريباً.',
    },
  }

  const gallery = [media.courtyard, media.gym, media.kidsPool, media.library]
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
    // Without uploads the gallery has nothing to show and the location only had the masterplan; the slider falls back to the project's own gallery.
    const kept = textOnly ? blocks.filter((b) => b.blockType !== 'gallery' && b.blockType !== 'projectLocation') : blocks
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
