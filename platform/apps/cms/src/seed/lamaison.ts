/**
 * La Maison content as published on lamaison-re.com (scraped 2026-10-13).
 * Where the live site contradicts itself, the conflicting field is left empty
 * rather than guessed. Arabic names are working transliterations awaiting
 * confirmation from La Maison.
 */

export type AreaSeed = {
  slug: string
  name: { en: string; ar: string }
  summary: { en: string; ar: string }
  paint: string
  cover?: string
}

export const AREAS: AreaSeed[] = [
  {
    slug: 'yas-island',
    name: { en: 'Yas Island', ar: 'جزيرة ياس' },
    summary: {
      en: 'Leisure island with Yas Marina Circuit, Ferrari World and Yas Mall; waterfront apartments and villas popular with families and investors.',
      ar: 'جزيرة الترفيه التي تضم حلبة مرسى ياس وعالم فيراري وياس مول، وتجمع شققاً وفللاً على الواجهة المائية تجذب العائلات والمستثمرين.',
    },
    paint: '#0f4c55',
    cover: 'yas-island.webp',
  },
  {
    slug: 'saadiyat-island',
    name: { en: 'Saadiyat Island', ar: 'جزيرة السعديات' },
    summary: {
      en: 'Cultural district home to the Louvre Abu Dhabi, with beachfront villas and low-density residences.',
      ar: 'المنطقة الثقافية التي تحتضن متحف اللوفر أبوظبي، مع فلل على الشاطئ ومجمعات سكنية منخفضة الكثافة.',
    },
    paint: '#1d3a6e',
    cover: 'saadiyat-reserve-3.webp',
  },
  {
    slug: 'al-reem-island',
    name: { en: 'Al Reem Island', ar: 'جزيرة الريم' },
    summary: {
      en: 'High-rise waterfront district beside downtown Abu Dhabi, known for apartments and steady rental demand.',
      ar: 'حي أبراج على الواجهة المائية بجوار وسط أبوظبي، معروف بالشقق والطلب الثابت على الإيجار.',
    },
    paint: '#4b2846',
  },
  {
    slug: 'jubail-island',
    name: { en: 'Jubail Island', ar: 'جزيرة الجبيل' },
    summary: {
      en: 'Mangrove-fringed villa community between Saadiyat and Yas, with large plots and private shoreline.',
      ar: 'مجتمع فلل تحيط به أشجار القرم بين السعديات وياس، بقطع أراضٍ واسعة وواجهة بحرية خاصة.',
    },
    paint: '#2c4f30',
    cover: 'jubail-villas-1.jpg',
  },
]

export const DEVELOPERS: { slug: string; name: string; summary?: string; website?: string; partner: boolean }[] = [
  { slug: 'aldar', name: 'Aldar Properties', summary: 'Abu Dhabi’s largest listed developer, behind Yas Island, Saadiyat and Al Raha Beach communities.', website: 'https://www.aldar.com', partner: true },
  { slug: 'la-maison-engineering', name: 'La Maison Engineering', summary: 'The group’s own villa developer, building La Maison’s exclusive villa collections.', partner: false },
  { slug: 'nord-development', name: 'Nord Development', partner: true },
  { slug: 'emaar', name: 'Emaar', partner: true },
  { slug: 'damac', name: 'DAMAC', partner: true },
  { slug: 'eagle-hills', name: 'Eagle Hills', partner: true },
  { slug: 'bloom', name: 'Bloom Holding', partner: true },
  { slug: 'reportage', name: 'Reportage Properties', partner: true },
  { slug: 'imkan', name: 'IMKAN', partner: true },
  { slug: 'nakheel', name: 'Nakheel', partner: true },
  { slug: 'q-properties', name: 'Q Properties', partner: true },
  { slug: 'binghatti', name: 'Binghatti', partner: true },
  { slug: 'dar-global', name: 'Dar Global', partner: true },
  { slug: 'tilal', name: 'Tilal', partner: true },
  { slug: 'nine-yards', name: '9Yards', partner: true },
  { slug: 'mag', name: 'MAG', partner: true },
]

type Milestone = { label: { en: string; ar: string }; percent: number }
const m = (en: string, ar: string, percent: number): Milestone => ({ label: { en, ar }, percent })

export type ProjectSeed = {
  slug: string
  title: { en: string; ar: string }
  summary: { en: string; ar: string }
  /** Longer, informative text for search snippets and social cards */
  metaDescription: string
  area: string
  developer: string
  status: 'off-plan' | 'under-construction' | 'ready'
  exclusive?: boolean
  priceFrom?: number
  sizeFrom?: number
  sizeTo?: number
  bedroomsFrom: number
  bedroomsTo: number
  propertyTypes: string[]
  handover?: string
  permitNumber?: string
  paymentPlan: Milestone[]
  images: string[]
  amenities?: string[]
  faqs?: { q: { en: string; ar: string }; a: { en: string; ar: string } }[]
}

export const PROJECTS: ProjectSeed[] = [
  {
    slug: 'yas-lea-villas',
    title: { en: 'Yas Lea Villas', ar: 'فلل ياس ليا' },
    summary: {
      en: 'Corner, single-row villas on Yas Island.',
      ar: 'فلل زاوية بصف واحد في جزيرة ياس.',
    },
    metaDescription: 'Corner, single-row villas on Yas Island built by La Maison Engineering, from AED 6.5M, held as a La Maison exclusive.',
    area: 'yas-island',
    developer: 'la-maison-engineering',
    status: 'under-construction',
    exclusive: true,
    priceFrom: 6_500_000,
    bedroomsFrom: 4,
    bedroomsTo: 6,
    propertyTypes: ['villa'],
    paymentPlan: [m('During construction', 'أثناء البناء', 30), m('Final payment', 'الدفعة النهائية', 70)],
    images: ['yas-lea-villas-3.png', 'yas-lea-villas-2.png', 'yas-lea-villas-1.png'],
    amenities: ['parks', 'kids-play', 'covered-parking', 'smart-home'],
  },
  {
    slug: 'saadiyat-reserve',
    title: { en: 'Saadiyat Reserve', ar: 'سعديات ريزيرف' },
    summary: {
      en: 'Villas by Aldar on Saadiyat Island.',
      ar: 'فلل من الدار في جزيرة السعديات.',
    },
    metaDescription: 'Four and five-bedroom villas by Aldar on Saadiyat Island, from 5,059 sq ft, with a construction-linked 50/50 payment plan.',
    area: 'saadiyat-island',
    developer: 'aldar',
    status: 'under-construction',
    exclusive: true,
    sizeFrom: 5059,
    bedroomsFrom: 4,
    bedroomsTo: 5,
    propertyTypes: ['villa'],
    permitNumber: '2022/110193',
    paymentPlan: [m('During construction', 'أثناء البناء', 50), m('On completion', 'عند الإنجاز', 50)],
    images: ['saadiyat-reserve-3.webp', 'saadiyat-reserve-1.webp', 'saadiyat-reserve-2.webp'],
    amenities: ['parks', 'pool', 'gym', 'schools-nearby'],
  },
  {
    slug: 'jubail-villas',
    title: { en: 'Jubail Villas', ar: 'فلل الجبيل' },
    summary: {
      en: 'Villas by La Maison Engineering on Jubail Island.',
      ar: 'فلل من لا ميزون للهندسة في جزيرة الجبيل.',
    },
    metaDescription: 'Seven and eight-bedroom villas on Jubail Island by La Maison Engineering, from AED 15.5M, a La Maison exclusive.',
    area: 'jubail-island',
    developer: 'la-maison-engineering',
    status: 'under-construction',
    exclusive: true,
    priceFrom: 15_500_000,
    bedroomsFrom: 7,
    bedroomsTo: 8,
    propertyTypes: ['villa'],
    paymentPlan: [m('During construction', 'أثناء البناء', 30), m('Final payment', 'الدفعة النهائية', 70)],
    images: ['jubail-villas-1.jpg', 'jubail-villas-2.png', 'jubail-villas-3.png'],
    amenities: ['pool', 'beach-access', 'parks', 'sea-view'],
  },
  {
    slug: 'novayas',
    title: { en: 'NOVAYAS', ar: 'نوفاياس' },
    summary: {
      en: 'Freehold apartments and penthouses on Yas Island.',
      ar: 'شقق وبنتهاوس بتملك حر في جزيرة ياس.',
    },
    metaDescription: 'Freehold off-plan apartments and penthouses on Yas Island by Nord Development, one to four bedrooms from 441 sq ft.',
    area: 'yas-island',
    developer: 'nord-development',
    status: 'off-plan',
    sizeFrom: 441,
    bedroomsFrom: 1,
    bedroomsTo: 4,
    propertyTypes: ['apartment', 'penthouse'],
    permitNumber: '20260000821244',
    paymentPlan: [m('During construction', 'أثناء البناء', 40), m('On handover', 'عند التسليم', 60)],
    images: ['novayas-1.webp', 'novayas-2.webp'],
  },
  {
    slug: 'yas-riva-residences',
    title: { en: 'Yas Riva Residences', ar: 'مساكن ياس ريفا' },
    summary: {
      en: 'Waterfront apartments by Aldar on Yas Island.',
      ar: 'شقق على الواجهة المائية من الدار في جزيرة ياس.',
    },
    metaDescription: 'Off-plan apartments by Aldar on Yas Island, studio to three bedrooms from 500 sq ft, handover Q4 2029.',
    area: 'yas-island',
    developer: 'aldar',
    status: 'off-plan',
    sizeFrom: 500,
    bedroomsFrom: 0,
    bedroomsTo: 3,
    propertyTypes: ['apartment'],
    handover: '2029-10-01',
    permitNumber: '20250000670580',
    paymentPlan: [
      m('On booking', 'عند الحجز', 5),
      m('During construction', 'أثناء البناء', 60),
      m('On handover', 'عند التسليم', 35),
    ],
    images: ['yas-riva-residences-1.webp', 'yas-riva-residences-2.webp'],
  },
  {
    slug: 'the-row-saadiyat',
    title: { en: 'The Row Saadiyat', ar: 'ذا رو السعديات' },
    summary: {
      en: 'Seven mid-rise buildings and 717 apartments in the Saadiyat Cultural District.',
      ar: 'سبعة مبانٍ متوسطة الارتفاع و717 شقة في المنطقة الثقافية بالسعديات.',
    },
    metaDescription: 'Seven mid-rise buildings of 717 apartments by Aldar in the Saadiyat Cultural District, one to three bedrooms, handover Q1 2030.',
    area: 'saadiyat-island',
    developer: 'aldar',
    status: 'off-plan',
    sizeFrom: 958,
    sizeTo: 4800,
    bedroomsFrom: 1,
    bedroomsTo: 3,
    propertyTypes: ['apartment'],
    handover: '2030-01-01',
    permitNumber: '20250000646205',
    paymentPlan: [
      m('On booking', 'عند الحجز', 5),
      m('During construction', 'أثناء البناء', 60),
      m('On handover', 'عند التسليم', 35),
    ],
    images: ['the-row-saadiyat-1.webp', 'the-row-saadiyat-2.webp'],
    faqs: [
      {
        q: { en: 'When is handover for The Row Saadiyat?', ar: 'متى موعد تسليم ذا رو السعديات؟' },
        a: { en: 'Handover is scheduled for Q1 2030.', ar: 'التسليم مقرر في الربع الأول من عام 2030.' },
      },
      {
        q: { en: 'What is the payment plan?', ar: 'ما هي خطة السداد؟' },
        a: {
          en: '5% on booking, 60% during construction and 35% on handover.',
          ar: '5% عند الحجز، و60% أثناء البناء، و35% عند التسليم.',
        },
      },
    ],
  },
  {
    slug: 'mayan',
    title: { en: 'Mayan', ar: 'مايان' },
    summary: {
      en: 'Ready-to-move residences by Aldar on Yas Island.',
      ar: 'مساكن جاهزة للسكن من الدار في جزيرة ياس.',
    },
    metaDescription: 'Ready residences by Aldar on Yas Island, studios to four bedrooms from 452 to 9,073 sq ft.',
    area: 'yas-island',
    developer: 'aldar',
    status: 'ready',
    sizeFrom: 452,
    sizeTo: 9073,
    bedroomsFrom: 0,
    bedroomsTo: 4,
    propertyTypes: ['apartment', 'penthouse'],
    permitNumber: '2016/377676',
    paymentPlan: [m('On signing the SPA', 'عند توقيع اتفاقية البيع', 10), m('On handover', 'عند التسليم', 90)],
    images: ['mayan-1.jpg', 'mayan-2.webp'],
    amenities: ['pool', 'gym', 'golf', 'sea-view', 'kids-play'],
    faqs: [
      {
        q: { en: 'Is Mayan ready to move in?', ar: 'هل مايان جاهز للسكن؟' },
        a: { en: 'Yes. Mayan is a completed, ready community on Yas Island.', ar: 'نعم، مايان مجتمع مكتمل وجاهز للسكن في جزيرة ياس.' },
      },
    ],
  },
]
