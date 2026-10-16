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
  {
    slug: 'ramhan-island',
    name: { en: 'Ramhan Island', ar: 'جزيرة رمحان' },
    summary: {
      en: 'Island off Abu Dhabi’s eastern shore, reached by a dedicated bridge, where Eagle Hills is building the Zen and Flow villa communities among mangroves, 15–20 minutes from the city centre.',
      ar: 'جزيرة قبالة الساحل الشرقي لأبوظبي يصلها جسر مخصص، حيث تبني إيجل هيلز مجتمعي الفلل زِن وفلو بين أشجار القرم، على بُعد 15 إلى 20 دقيقة من وسط المدينة.',
    },
    paint: '#6b4423',
  },
  {
    slug: 'zayed-city',
    name: { en: 'Zayed City', ar: 'مدينة زايد' },
    summary: {
      en: 'Planned mainland district in Abu Dhabi’s capital district, where Bloom’s Almeria, Seville and Granada neighbourhoods are adding villas and townhouses inland of the airport.',
      ar: 'حي مخطط في البر الرئيسي ضمن المنطقة العاصمة بأبوظبي، حيث تضيف أحياء ألميريا وإشبيلية وغرناطة من بلوم فللاً وتاون هاوس في الداخل قرب المطار.',
    },
    paint: '#3f3a5e',
  },
]

export type DeveloperSeed = {
  slug: string
  name: string
  summary?: string
  website?: string
  partner: boolean
  founded?: number
  headquarters?: string
  /** Paragraphs of the About section */
  about?: string[]
  facts?: { label: string; value: string }[]
  faqs?: { question: string; answer: string }[]
}

export const DEVELOPERS: DeveloperSeed[] = [
  {
    slug: 'aldar',
    name: 'Aldar Properties',
    summary: 'Abu Dhabi’s largest listed developer, behind Yas Island, Saadiyat and Al Raha Beach communities.',
    website: 'https://www.aldar.com',
    partner: true,
    founded: 2004,
    headquarters: 'Abu Dhabi',
    about: [
      'Aldar is the master developer behind much of modern Abu Dhabi, from the Yas Island and Saadiyat Island communities to Al Raha Beach and Al Reem.',
      'Its residential releases range from waterfront apartments to golf-course villas, typically sold off-plan with payment plans spread across construction.',
    ],
    faqs: [
      { question: 'Can foreigners buy Aldar property?', answer: 'Yes. Aldar’s major communities are in Abu Dhabi investment zones, where buyers of any nationality can own freehold.' },
      { question: 'Does Aldar offer payment plans?', answer: 'Most off-plan releases do, usually with a deposit at booking and the balance in instalments through construction and handover. An advisor can share the plan for a specific release.' },
    ],
  },
  { slug: 'la-maison-engineering', name: 'La Maison Engineering', summary: 'The group’s own villa developer, building La Maison’s exclusive villa collections.', partner: false },
  { slug: 'nord-development', name: 'Nord Development', partner: true },
  { slug: 'emaar', name: 'Emaar', partner: true },
  { slug: 'damac', name: 'DAMAC', partner: true },
  { slug: 'eagle-hills', name: 'Eagle Hills', partner: true },
  { slug: 'bloom', name: 'Bloom Holding', partner: true },
  { slug: 'reportage', name: 'Reportage Properties', partner: true },
  {
    slug: 'imkan',
    name: 'IMKAN',
    summary: 'Abu Dhabi developer owned by Abu Dhabi Capital Group, behind Nudra on Saadiyat, Pixel in Makers District and AlJurf.',
    partner: true,
    founded: 2017,
    headquarters: 'Abu Dhabi',
    about: [
      'IMKAN is a wholly owned subsidiary of Abu Dhabi Capital Group (ADCG). It sets out to create places that enrich the lives of the people who live in them, and runs a research and development platform to find solutions for each project.',
      'Its portfolio includes Nudra, a collection of 37 residences on Saadiyat Island; Pixel, seven towers in Makers District on Al Reem Island; and AlJurf, a coastal villa community at Sahel Al Emarat.',
    ],
    facts: [
      { label: 'Projects worldwide', value: '26' },
      { label: 'Markets', value: 'UAE, Morocco, Egypt, Seychelles, Montenegro, Sri Lanka' },
      { label: 'Parent company', value: 'Abu Dhabi Capital Group' },
    ],
  },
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

/**
 * Google reviews, read from the reviews widget embedded on the live homepage
 * (lamaison-re.com, 22 reviews in the widget payload, read 2026-10-16).
 * Quotes are verbatim, including the reviewers' own spelling; where one long
 * review is shortened the cut is marked […] and nothing is reworded.
 * `relativeDate`
 * is the string the widget rendered; `reviewedOn` is the widget's own
 * timestamp for the same review. Reviews the widget carried with a rating but
 * no written text are not listed, since there is nothing to quote.
 */
export type TestimonialSeed = {
  author: string
  rating: number
  quote: string
  /** As displayed by the source widget, e.g. '4 months ago' */
  relativeDate: string
  /** ISO date from the widget's own timestamp for the review */
  reviewedOn: string
  source: 'Google'
}

export const GOOGLE_RATING: { rating: number; count: number; source: 'Google' } = {
  rating: 4.9,
  count: 87,
  source: 'Google',
}

export const TESTIMONIALS: TestimonialSeed[] = [
  {
    author: 'Ahmed Alh',
    rating: 5,
    quote:
      'My experience with Tariq was excellent. He\'s a true professional and very helpful, following up with me every step of the way and ensuring complete transparency in all details. His approach is refined and honest, and there was absolutely no pressure or insistence. I highly recommend him to anyone looking for a top-notch real estate broker in the UAE.',
    relativeDate: '4 months ago',
    reviewedOn: '2026-06-12',
    source: 'Google',
  },
  {
    author: 'maya tang',
    rating: 5,
    quote: 'Mohamed Tariq this guy work is very nice isgood partner work together',
    relativeDate: '4 months ago',
    reviewedOn: '2026-06-11',
    source: 'Google',
  },
  {
    author: 'Shabbar Muhammad',
    rating: 4,
    quote: 'Very co operative staff',
    relativeDate: '6 months ago',
    reviewedOn: '2026-04-18',
    source: 'Google',
  },
  {
    author: 'Irina Othman',
    rating: 5,
    quote: 'The best agency we ever worked with. Highly recommended. Good network, seamless process.',
    relativeDate: '7 months ago',
    reviewedOn: '2026-03-14',
    source: 'Google',
  },
  {
    author: 'Ahmed Marzouk',
    rating: 5,
    quote:
      'A huge thanks to Mr .Ahmed Gamal for all his help! He guided us through so many different areas in Abu Dhabi and was incredibly patient, showing us countless properties. He never rushed us and was always supportive. We\'ve had to pause our search for now, but the moment we are ready to buy, we will 100% be reaching out to Ahmed again. He is the only agent we trust. Highly recommended!',
    relativeDate: '11 months ago',
    reviewedOn: '2025-11-24',
    source: 'Google',
  },
  {
    author: 'Alazem Legal Consultants',
    rating: 5,
    quote:
      'An excellent company characterized by transparency and credibility with its customers. Thanks to Engineer Hisham and Engineer Montaser',
    relativeDate: '2 years ago',
    reviewedOn: '2025-02-24',
    source: 'Google',
  },
  {
    author: 'Carole Elia',
    rating: 5,
    quote:
      'Nicole is probably the most professional and correct real estate agent I have encountered. Unfortunately I’m not interested in an acquisition or sale at the present time, but will surely contact her when needed and recommend her to interested parties',
    relativeDate: '2 years ago',
    reviewedOn: '2025-02-08',
    source: 'Google',
  },
  {
    author: 'Omar Adi',
    rating: 5,
    quote:
      'Michael provided exceptional service to. Apartment was up to par, and the services promised were over delivered. His follow-up was a bit frequent—but in a good way, showcasing his genuine dedication. His professional approach and attention to detail made all the difference. Based on these experiences, Michael is highly recommended for anyone seeking real estate expertise in the area.',
    relativeDate: '2 years ago',
    reviewedOn: '2025-02-08',
    source: 'Google',
  },
  {
    author: 'Ninar Mella',
    rating: 5,
    quote:
      'Great and professional company. The atmosphere is positive, and their service is excellent. All the clients are happy to work with lamaison , as we stand out for our honesty, speed, and cooperation. One of the best experiences ever',
    relativeDate: '2 years ago',
    reviewedOn: '2025-02-07',
    source: 'Google',
  },
  {
    author: 'Kholod Khaled',
    rating: 5,
    quote: 'Thank you for your kind cooperation',
    relativeDate: '2 years ago',
    reviewedOn: '2024-05-02',
    source: 'Google',
  },
  {
    author: 'Mak Sai',
    rating: 5,
    quote: 'Professional company with quality services and experience',
    relativeDate: '3 years ago',
    reviewedOn: '2024-02-03',
    source: 'Google',
  },
  {
    author: 'Rabiaa Arab',
    rating: 5,
    quote:
      'La Maison Real estate provided exceptional service throughout my home buying process. Their team\'s expertise and dedication made the experience stress-free, and I\'m thrilled with the outcome. I highly recommend their services to anyone in search of a reliable and trustworthy real estate agency.',
    relativeDate: '3 years ago',
    reviewedOn: '2024-01-16',
    source: 'Google',
  },
  {
    author: 'Sywar Njim',
    rating: 5,
    quote:
      'I recently had the pleasure of working with LA MAISON REAL ESTATE to purchase my new home, and I couldn\'t be more impressed with their level of service. From the moment I contacted them, they were attentive, professional, and incredibly knowledgeable about the local market. The team at LA MAISON REAL ESTATE took the time to understand my needs and preferences, and they were able to show me a variety of properties that matched what I was looking for. They were patient and never made me feel rushed to make a decision. Throughout the entire process, they were excellent communicators, keeping me updated on new listings, scheduled viewings, and any developments with the properties we were considering. […]',
    relativeDate: '3 years ago',
    reviewedOn: '2024-01-16',
    source: 'Google',
  },
  {
    author: 'Don Cox',
    rating: 5,
    quote:
      'Thanks to Mr. Hisham Selah and his team for helping me find an apartment in Al Raha, Abu Dhabi. I worked with Nabil, and he was very professional and courteous at finding the perfect home for me. I would use this service again.',
    relativeDate: '4 years ago',
    reviewedOn: '2023-01-03',
    source: 'Google',
  },
]

/**
 * Blog posts from the WordPress REST API (/wp-json/wp/v2/posts, 24 published
 * posts, read 2026-10-16), most recent twelve. Summaries are the WordPress
 * excerpt with HTML stripped and trimmed to a clean sentence; no text is added.
 */
export type PostSeed = {
  slug: string
  title: string
  summary: string
  /** ISO 8601, from the WordPress publish date */
  publishedAt: string
  /** Original WordPress permalink, for the redirect map */
  sourceUrl: string
  /** The post's WordPress featured image, under assets/lamaison/ */
  image: string
  /** Slugs from POST_CATEGORIES; WordPress's 'Uncategorized' is left out */
  categories?: string[]
}

/** The WordPress categories (/wp-json/wp/v2/categories) the posts above use. */
export const POST_CATEGORIES = [
  { slug: 'real-estate', title: { en: 'Real Estate', ar: 'العقارات' } },
  { slug: 'buying-properties', title: { en: 'Buying Properties', ar: 'شراء العقارات' } },
  { slug: 'location', title: { en: 'Location', ar: 'الموقع' } },
  { slug: 'price', title: { en: 'Price', ar: 'السعر' } },
]

export const POSTS: PostSeed[] = [
  {
    slug: 'dubai-real-estate-market-reaches-aed-176-7b-in-q1-2026-driven-by-strong-off-plan-sales',
    title: 'Dubai real estate market reaches AED 176.7B in Q1 2026, driven by strong off-plan sales',
    summary:
      'Dubai’s real estate sector has entered 2026 with impressive momentum, recording AED 176.7 billion in property sales during the first quarter alone.',
    publishedAt: '2026-04-09T07:48:47Z',
    sourceUrl:
      'https://lamaison-re.com/dubai-real-estate-market-reaches-aed-176-7b-in-q1-2026-driven-by-strong-off-plan-sales/',
    image: 'lamaison/post-dubai-q1-2026.jpg',
  },
  {
    slug: 'starlink-has-officially-landed-in-the-uae',
    title: 'Starlink has officially landed in the UAE',
    summary:
      'In an era defined by constant connectivity, Starlink stands as a new solution, reshaping how internet access is delivered through a network of satellites rather than ground infrastructure.',
    publishedAt: '2026-03-30T11:25:19Z',
    sourceUrl: 'https://lamaison-re.com/starlink-has-officially-landed-in-the-uae/',
    image: 'lamaison/post-starlink-uae.jpg',
  },
  {
    slug: 'strong-real-estate-market-activity-in-abu-dhabi-during-march',
    title: 'Strong real estate market activity in Abu Dhabi during March',
    summary:
      'The real estate sector in Abu Dhabi continued its strong performance from the beginning to mid-March, recording sales of nearly AED 4 billion, reflecting the growing confidence in the local property market.',
    publishedAt: '2026-03-09T06:52:04Z',
    sourceUrl: 'https://lamaison-re.com/strong-real-estate-market-activity-in-abu-dhabi-during-march/',
    image: 'lamaison/post-abu-dhabi-march.jpg',
  },
  {
    slug: 'integrated-cities-a-new-milestone-in-the-uae-real-estate-market',
    title: 'Integrated Cities – A New Milestone in the UAE Real Estate Market',
    summary:
      'During 2025, the UAE real estate sector witnessed notable activity, reflected in the announcement of major projects that went beyond traditional development, introducing models of integrated and sustainable cities that bring together living, working, entertainment and services within a single system.',
    publishedAt: '2026-02-09T06:23:43Z',
    sourceUrl: 'https://lamaison-re.com/integrated-cities-a-new-milestone-in-the-uae-real-estate-market/',
    image: 'lamaison/post-integrated-cities.jpg',
  },
  {
    slug: 'a-new-era-takes-off-dubai-completes-its-first-manned-electric-air-taxi-flight',
    title: 'A New Era Takes Off: Dubai Completes Its First Manned Electric Air Taxi Flight',
    summary:
      'The Roads and Transport Authority, in collaboration with Joby Aviation, carried out the first manned flight of the electric air taxi capable of vertical take-off and landing between two different locations.',
    publishedAt: '2025-11-20T10:31:47Z',
    sourceUrl:
      'https://lamaison-re.com/a-new-era-takes-off-dubai-completes-its-first-manned-electric-air-taxi-flight/',
    image: 'lamaison/post-air-taxi.jpg',
    categories: ['real-estate'],
  },
  {
    slug: 'uae-banks-compete-for-homebuyers',
    title: 'UAE Banks Compete for Homebuyers',
    summary:
      'Banks in the UAE are witnessing growing competition in offering mortgage financing deals for citizens and residents, including flexible repayment start periods of up to 90 days for new financing and 180 days for transferring an existing mortgage.',
    publishedAt: '2025-11-04T12:13:21Z',
    sourceUrl: 'https://lamaison-re.com/uae-banks-compete-for-homebuyers/',
    image: 'lamaison/post-uae-banks.jpg',
    categories: ['real-estate'],
  },
  {
    slug: 'yas-island-tops-rental-prices-while-mussafah-records-the-lowest',
    title: 'Yas Island Tops Rental Prices, While Mussafah Records the Lowest',
    summary:
      'Abu Dhabi’s real estate market showed balanced availability and demand dynamics in August and September, with slight movements in prices.',
    publishedAt: '2025-10-20T12:51:28Z',
    sourceUrl: 'https://lamaison-re.com/yas-island-tops-rental-prices-while-mussafah-records-the-lowest/',
    image: 'lamaison/post-yas-rents.webp',
  },
  {
    slug: 'touch-the-sky-the-roof-walk-experience-is-back',
    title: 'Touch the Sky: The Roof Walk Experience is Back!',
    summary:
      'After 3 years of absence, one of Yas Island’s most exciting experiences is back, giving guests the chance to see Ferrari World from a completely new perspective.',
    publishedAt: '2025-10-16T06:37:40Z',
    sourceUrl: 'https://lamaison-re.com/touch-the-sky-the-roof-walk-experience-is-back/',
    image: 'lamaison/post-roof-walk.png',
  },
  {
    slug: 'global-village-is-back',
    title: 'Global Village is Back!',
    summary:
      'Global Village is one of Dubai’s top entertainment destinations, offering attractions, activities, cultural exhibits, and cuisines from around the world.',
    publishedAt: '2025-09-24T11:46:36Z',
    sourceUrl: 'https://lamaison-re.com/global-village-is-back/',
    image: 'lamaison/post-global-village.png',
    categories: ['location', 'real-estate'],
  },
  {
    slug: 'real-estate-boom-along-the-etihad-rail-line',
    title: 'Real Estate Boom Along the Etihad Rail Line',
    summary:
      'The launch of Etihad Rail marks a major milestone in the UAE’s infrastructure. It is expected to directly contribute to the growth of the real estate market and the increase in its value in the coming years.',
    publishedAt: '2025-09-08T07:06:49Z',
    sourceUrl: 'https://lamaison-re.com/real-estate-boom-along-the-etihad-rail-line/',
    image: 'lamaison/post-etihad-rail.png',
  },
  {
    slug: 'faya-mansion-the-most-expensive-in-abu-dhabi',
    title: 'Faya Mansion – The Most Expensive in Abu Dhabi',
    summary:
      'Aldar Properties has announced the completion of the sale of an ultra-luxurious mansion on Saadiyat Island, marking it as the most expensive deal in Abu Dhabi’s history.',
    publishedAt: '2025-07-28T06:13:02Z',
    sourceUrl: 'https://lamaison-re.com/faya-mansion-the-most-expensive-in-abu-dhabi/',
    image: 'lamaison/post-faya-mansion.png',
    categories: ['buying-properties', 'price', 'real-estate'],
  },
  {
    slug: 'al-maryah-island-waterfront-development',
    title: 'Al Maryah Island Waterfront Development',
    summary:
      'Mubadala has announced the development of Al Maryah Island’s waterfront to enhance its status and transform it into a world-class destination, ready for living, working, investing, and entertainment in Abu Dhabi.',
    publishedAt: '2025-07-25T11:37:39Z',
    sourceUrl: 'https://lamaison-re.com/al-maryah-island-waterfront-development/',
    image: 'lamaison/post-al-maryah.png',
    categories: ['location', 'real-estate'],
  },
]

/**
 * Named agents. The WordPress site exposes no agent post type and only two
 * WordPress accounts, both generic admin logins ('admin',
 * 'admilamarketingmaison'), so there are no real named people to migrate.
 * Reviewers name advisors in passing, which is not a verified roster.
 * Left empty until La Maison supplies names, titles and photographs.
 */
export type AgentSeed = {
  name: string
  role: { en: string; ar: string }
  photo?: string
}

export const AGENTS: AgentSeed[] = []
