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
  {
    slug: 'la-maison-engineering',
    name: 'La Maison Engineering',
    summary: 'The group’s own villa developer, building La Maison’s exclusive villa collections.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'La Maison Engineering is the development arm of the La Maison group. It builds small collections of villas that La Maison sells as exclusive mandates, so buyers deal with the people who design, build and sell the homes.',
      'Its releases so far are Yas Lea Villas, corner and single-row villas on Yas Island, and Jubail Villas on Jubail Island.',
    ],
  },
  {
    slug: 'nord-development',
    name: 'Nord Development',
    summary: 'Boutique Abu Dhabi developer and subsidiary of Goldfield Holding, behind NOVAYAS, a low-density residential project on Yas Island.',
    partner: true,
    headquarters: 'Abu Dhabi',
    about: [
      'Nord, also known as Nord Lifestyle Development, is an Abu Dhabi developer owned by Goldfield Holding. It works on a small scale, with design-led residential buildings rather than large master plans.',
      'Its first release, NOVAYAS on Yas Island, is a mixed-use building of 96 homes, valued at around AED 300 million and launched in early 2026.',
    ],
    facts: [{ label: 'Parent company', value: 'Goldfield Holding' }],
  },
  {
    slug: 'emaar',
    name: 'Emaar',
    summary: 'Dubai’s best-known master developer, founded in 1997 and behind Downtown Dubai, Burj Khalifa and The Dubai Mall.',
    partner: true,
    founded: 1997,
    headquarters: 'Dubai',
    about: [
      'Emaar Properties was founded in Dubai in 1997 and grew into one of the largest developers in the region. It built Downtown Dubai around Burj Khalifa, the world’s tallest building, which opened in 2010, along with The Dubai Mall and the Dubai Fountain.',
      'Its business spans master-planned communities, shopping malls, hotels and leisure, and it has developed projects in several countries beyond the UAE.',
    ],
    facts: [{ label: 'Landmarks', value: 'Burj Khalifa, The Dubai Mall, Downtown Dubai' }],
  },
  {
    slug: 'damac',
    name: 'DAMAC',
    summary: 'Dubai developer founded in 2002, whose Abu Dhabi releases sit on Al Reem Island: the C3 Marina Bay 2 tower and the Oceanscape apartments and townhouses.',
    partner: true,
    founded: 2002,
    headquarters: 'Dubai',
    about: [
      'DAMAC Properties was founded in 2002 by Hussain Sajwani and has become one of the Gulf’s largest private developers, with more than 48,000 homes delivered across the region and further afield. It is known for luxury towers and branded residences, and it also runs hotels under its own and partner brands.',
      'In Abu Dhabi its work is concentrated on Al Reem Island, where it has delivered towers such as C3 Marina Bay 2 alongside the Oceanscape apartments and townhouses.',
    ],
    facts: [
      { label: 'Founder', value: 'Hussain Sajwani' },
      { label: 'Abu Dhabi projects', value: 'C3 Marina Bay 2, Oceanscape (Al Reem Island)' },
    ],
  },
  {
    slug: 'eagle-hills',
    name: 'Eagle Hills',
    summary: 'Abu Dhabi-based developer founded in 2014, building the island community on Ramhan Island: The Bristol Residences and the Ramhan Island villa phases.',
    partner: true,
    founded: 2014,
    headquarters: 'Abu Dhabi',
    about: [
      'In Abu Dhabi, Eagle Hills is focused on Ramhan Island, off the capital’s eastern shore, where it is releasing waterfront villas in phases alongside The Bristol Residences apartments.',
    ],
    facts: [{ label: 'Abu Dhabi community', value: 'Ramhan Island' }],
  },
  {
    slug: 'bloom',
    name: 'Bloom Holding',
    summary: 'Abu Dhabi developer behind Bloom Living in Zayed City, a series of Spanish-named villa and townhouse neighbourhoods, and Soho Square and Park View on Saadiyat Island.',
    partner: true,
    founded: 1999,
    headquarters: 'Abu Dhabi',
    about: [
      'Bloom’s largest community is Bloom Living in Zayed City, released in neighbourhoods named after Spanish cities — Almeria, Seville, Granada, Olvera and Marbella — with villas, townhouses and apartments around shared parks.',
      'On Saadiyat Island it has delivered Soho Square and Park View, and its Alhambra release adds apartments and penthouses to Zayed City.',
    ],
    facts: [
      { label: 'Communities', value: 'Zayed City, Saadiyat Island' },
      { label: 'Flagship', value: 'Bloom Living' },
    ],
  },
  {
    slug: 'reportage',
    name: 'Reportage Properties',
    summary: 'Developer founded in 2014 with mid-market apartments and townhouses across Abu Dhabi: Perla I and II on Yas Island, Vista 3 on Al Reem and Plaza in Masdar City.',
    partner: true,
    founded: 2014,
    headquarters: 'Abu Dhabi',
    about: [
      'Reportage Properties was set up in Abu Dhabi in 2014 by founders with decades of construction experience. Its first launch, Leonardo Residence in Masdar City, was completed in 2018, and it has since grown into an international group with projects in Egypt, Saudi Arabia, Türkiye, Morocco and other markets.',
      'In Abu Dhabi it focuses on attainable apartments and townhouses with long payment plans: Perla I and II on Yas Island, Vista 3 on Al Reem Island and Plaza in Masdar City.',
    ],
    facts: [
      { label: 'First project', value: 'Leonardo Residence, Masdar City (2018)' },
      { label: 'Abu Dhabi communities', value: 'Yas Island, Al Reem Island, Masdar City' },
    ],
  },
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
  {
    slug: 'nakheel',
    name: 'Nakheel',
    summary: 'Dubai master developer behind Palm Jumeirah and much of the city’s man-made waterfront, now part of Dubai Holding.',
    partner: true,
    headquarters: 'Dubai',
    about: [
      'Nakheel is the government-backed developer behind Dubai’s island projects, starting with Palm Jumeirah, whose construction began in 2001. Its waterfront schemes have added more than 300 kilometres to the city’s original 70-kilometre coastline.',
      'Besides its islands it builds residential communities, retail and hotels across Dubai. In 2024 it became part of Dubai Holding.',
    ],
    facts: [
      { label: 'Parent company', value: 'Dubai Holding' },
      { label: 'Flagship', value: 'Palm Jumeirah' },
    ],
  },
  {
    slug: 'q-properties',
    name: 'Q Properties',
    summary: 'Abu Dhabi developer behind Sunset Valley, a villa and townhouse community on Al Reem Island.',
    partner: true,
    headquarters: 'Abu Dhabi',
    about: [
      'Q Properties is the real estate development arm of Q Holding, which is listed on the Abu Dhabi Securities Exchange. It develops residential, commercial and retail property, mainly in the capital.',
      'Its best-known release is Sunset Valley in Reem Hills, a gated community of four-bedroom twin villas and three-bedroom townhouses.',
    ],
    facts: [{ label: 'Parent company', value: 'Q Holding (ADX-listed)' }],
  },
  {
    slug: 'binghatti',
    name: 'Binghatti',
    summary: 'Family-owned Dubai developer founded in 2008, known for its distinctive towers and hypercar-branded residences with Bugatti and Mercedes-Benz.',
    partner: true,
    founded: 2008,
    headquarters: 'Dubai',
    about: [
      'Binghatti was founded in 2008 by Hussain Binghatti and his sons and remains owned by the family. It began in construction before turning to development, and runs its own design studio, set up in 2013 under architect Muhammad Binghatti.',
      'Its towers are recognisable for their sculpted façades, and it has partnered with automotive brands on branded residences, including Bugatti Residences and Mercedes-Benz Places in Dubai.',
    ],
    facts: [{ label: 'Branded partners', value: 'Bugatti, Mercedes-Benz' }],
  },
  {
    slug: 'dar-global',
    name: 'Dar Global',
    summary: 'International arm of Saudi Arabia’s Dar Al Arkan, listed in London, developing branded residences with partners such as Trump, Aston Martin and Elie Saab.',
    partner: true,
    founded: 2017,
    headquarters: 'Dubai',
    about: [
      'Dar Global was set up in 2017 as the international development arm of Dar Al Arkan, one of Saudi Arabia’s largest developers. In 2023 it listed on the London Stock Exchange, the first homegrown Saudi brand to do so.',
      'It specialises in luxury and branded residences, working with names such as Trump, Pagani, Aston Martin, Automobili Lamborghini and Elie Saab on projects in the Gulf and Europe.',
    ],
    facts: [
      { label: 'Parent company', value: 'Dar Al Arkan' },
      { label: 'Listing', value: 'London Stock Exchange (2023)' },
    ],
  },
  {
    slug: 'tilal',
    name: 'Tilal',
    summary: 'Sharjah developer founded in 2014 as a joint venture of Sharjah Asset Management and Eskan, behind the master-planned Tilal City.',
    partner: true,
    founded: 2014,
    headquarters: 'Sharjah',
    about: [
      'Tilal Properties is a joint venture between Sharjah Asset Management, the emirate’s investment arm, and Eskan Real Estate Development. It was among the first developers to offer freehold and free-lease ownership in Sharjah.',
      'Its flagship is Tilal City, a master-planned community of some 25 million square feet along Emirates Road, with villas, apartments and a large retail centre.',
    ],
    facts: [
      { label: 'Owners', value: 'Sharjah Asset Management, Eskan Real Estate Development' },
      { label: 'Flagship', value: 'Tilal City' },
    ],
  },
  {
    slug: 'nine-yards',
    name: '9Yards',
    summary: 'Abu Dhabi developer of waterfront homes: Sea La Vie on Yas Bay and Lamar Residences on Al Raha Beach, each mixing apartments, duplexes, penthouses and townhouses.',
    partner: true,
    headquarters: 'Abu Dhabi',
    about: [
      'Nine Yards Real Estate Development is an Abu Dhabi joint venture between Ethmar International Holding and Al Nahda International Holding.',
      'Its first project, Sea La Vie on Yas Bay, is a AED 2 billion waterfront development of 668 homes, from apartments and lofts to townhouses and penthouses. It followed with Lamar Residences on Al Raha Beach.',
    ],
    facts: [
      { label: 'Owners', value: 'Ethmar International Holding, Al Nahda International Holding' },
      { label: 'Abu Dhabi projects', value: 'Sea La Vie (Yas Bay), Lamar Residences (Al Raha Beach)' },
    ],
  },
  {
    slug: 'mag',
    name: 'MAG',
    summary: 'Group founded in 1978 whose Abu Dhabi residential project is MAG 5 Residences, apartments and penthouses on Al Reem Island.',
    partner: true,
    founded: 1978,
    about: [
      'MAG Group was founded in 1978 by Moafaq Al Gaddah, starting from a small trading business in Abu Dhabi, and has grown into a diversified group. Its real estate arm, MAG Lifestyle Development, has been led by Talal Moafaq Al Gaddah since 2014.',
      'Its projects range from mid-market apartments to luxury villas in Dubai. In Abu Dhabi it built MAG 5 Residences, apartments and penthouses on Al Reem Island.',
    ],
    facts: [{ label: 'Real estate arm', value: 'MAG Lifestyle Development' }],
  },

  // From the developers index on abu-dhabi.realestate (scraped 2026-11-02). Only
  // the facts are kept (founding year, head office, projects and areas); the copy
  // is written fresh from them. Their projects arrive with `pnpm import:abu-dhabi`.
  {
    slug: 'mubadala',
    name: 'Mubadala',
    summary: 'Abu Dhabi sovereign investor formed in 2017, whose real estate arm built Al Maryah Island, home to Abu Dhabi Global Market and the Four Seasons Private Residences.',
    partner: false,
    founded: 2017,
    headquarters: 'Abu Dhabi',
    about: [
      'Mubadala Investment Company was formed in 2017 by merging Mubadala Development Company with the International Petroleum Investment Company, and took in the Abu Dhabi Investment Council the following year. It invests across more than 50 countries, from aerospace and healthcare to technology and utilities.',
      'Its real estate and infrastructure business is behind Al Maryah Island, the 114-hectare business district that holds Abu Dhabi Global Market Square, the Al Sila and Al Sarab towers, and residences such as Al Maryah Vista and the Four Seasons Private Residences. It also delivered the Sorbonne University Abu Dhabi campus.',
    ],
    facts: [
      { label: 'Formed', value: '2017, merger of Mubadala Development and IPIC' },
      { label: 'Markets', value: 'More than 50 countries' },
      { label: 'Flagship district', value: 'Al Maryah Island' },
    ],
    faqs: [
      {
        question: 'What does Mubadala build in Abu Dhabi?',
        answer: 'Mainly Al Maryah Island: offices at Abu Dhabi Global Market Square, hotels, and branded and high-rise residences such as the Four Seasons Private Residences and Al Maryah Vista.',
      },
    ],
  },
  {
    slug: 'modon-properties',
    name: 'Modon Properties',
    summary: 'Abu Dhabi developer transforming Hudayriyat Island, with Bashayer, Wadeem, Nawayef Park Views and Hudayriyat Golf Estates, plus Tara Park and Muheira at Maysan on Al Reem.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Modon’s main community is Hudayriyat Island, just off the capital, where it is releasing apartments, townhouses, villas and residential plots in phases: Bashayer, Wadeem and Wadeem Gardens, Nawayef Park Views and the Hudayriyat Golf Estates.',
      'On Al Reem Island it has added Tara Park and Muheira at Maysan, both apartment buildings.',
    ],
    facts: [{ label: 'Communities', value: 'Hudayriyat Island, Al Reem Island' }],
  },
  {
    slug: 'radiant-real-estate',
    name: 'Radiant Real Estate',
    summary: 'Al Reem Island specialist behind a run of Radiant-branded towers: Radiant Square, Radiant Garden, Radiant Height, Radiant Elite Tower and Radiant Atrium.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Radiant Real Estate is a privately owned Abu Dhabi developer founded by the brothers Ahmed and Naser Amer Omar. It is based at Radiant Square on Al Reem Island, where all of its projects stand.',
      'Its towers mix apartments, duplexes and offices: Radiant Square, Radiant Garden, Radiant Height, Radiant Elite Tower and Radiant Atrium, whose two linked towers hold residences and offices.',
    ],
    facts: [{ label: 'Community', value: 'Al Reem Island' }],
  },
  {
    slug: 'ohana-development',
    name: 'Ohana Development',
    summary: 'Developer of branded residences in Abu Dhabi: Manchester City Yas Residences on Yas Island, Elie Saab Waterfront on Al Reem and Jacob & Co. Beachfront Living at AlJurf.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Ohana Development is a privately held developer based at Landmark Tower in Abu Dhabi, led by CEO Husein Salem, with offices in the UAE and Lebanon. It has built its name on branded residences, pairing each project with a fashion, jewellery or sports brand.',
      'Its Abu Dhabi projects include Elie Saab Waterfront on Al Reem Island, Jacob & Co. Beachfront Living at AlJurf, and Manchester City Yas Residences on Yas Canal, the first homes to carry the football club’s name.',
    ],
    facts: [
      { label: 'Communities', value: 'Yas Island, Al Reem Island, AlJurf' },
      { label: 'Brand partners', value: 'Manchester City, Elie Saab, Jacob & Co.' },
    ],
  },
  {
    slug: 'al-ain-properties',
    name: 'Al Ain Properties',
    summary: 'Real estate arm of Al Ain Holding, founded in 2005, behind Mangrove Village in Abu Dhabi Gate City and the Four Seasons Private Residences and Vida Residences on Saadiyat.',
    partner: false,
    founded: 2005,
    headquarters: 'Abu Dhabi',
    about: [
      'Al Ain Properties is the real estate subsidiary of Al Ain Holding, a diversified Abu Dhabi investment group established in 1996 with interests in property, hospitality, education and capital.',
      'Its residential work ranges from Mangrove Village in Abu Dhabi Gate City to high-end homes on Saadiyat Island, including the Four Seasons Private Residences and Vida Residences.',
    ],
    facts: [
      { label: 'Parent company', value: 'Al Ain Holding' },
      { label: 'Communities', value: 'Saadiyat Island, Abu Dhabi Gate City' },
    ],
  },
  {
    slug: 'tamouh',
    name: 'Tamouh',
    summary: 'One of the early developers of Al Reem Island, behind the Horizon Towers apartments and the Tamouh Tower offices.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Tamouh Investments is one of the three master developers that opened up Al Reem Island in the mid-2000s, and holds the largest share of the island. With the other master developers it set up Bunya, the authority that ran the island’s planning and services.',
      'Its flagship is Marina Square, a district of residential towers, offices, a mall and a hotel around a marina. Its portfolio also includes City of Lights, Horizon Towers, Marina Blue, Ocean Terrace and the Tamouh Tower offices.',
    ],
    facts: [{ label: 'Community', value: 'Al Reem Island' }],
  },
  {
    slug: 'taraf',
    name: 'Taraf',
    summary: 'Abu Dhabi developer behind JW Marriott Residences Yas Bay and Fay Valley, a villa and townhouse community in Masdar City.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Taraf is the real estate division of Yas Holding, an Abu Dhabi investment group, and began launching projects in 2023. It focuses on hotel-branded homes developed with Marriott International.',
      'JW Marriott Residences Yas Bay is a single beachfront building of 199 residences, from one-bedroom apartments to duplexes and penthouses. In Masdar City it is building Fay Valley, a community of villas and townhouses.',
    ],
    facts: [{ label: 'Communities', value: 'Yas Bay, Masdar City' }],
  },
  {
    slug: 'maam-group',
    name: 'MAAM Group',
    summary: 'Abu Dhabi group founded in 2005, developing apartment towers on the Corniche: Al Jowhara Tower and Meera Maam Residence.',
    partner: false,
    founded: 2005,
    headquarters: 'Abu Dhabi',
    about: [
      'MAAM Group was founded in Abu Dhabi in 2005 and covers property development, property management and facilities management, following a building from planning through to running it. It is chaired by Adel Al Hosani.',
      'Its residential towers stand along the Corniche and on Al Reem Island: Al Jowhara Tower, a 33-storey building of studios and apartments, plus Zakher MAAM, Pearl MAAM and Meera MAAM Residences. Its newest is Leaf Tower, a 56-storey residential tower on Al Reem Island.',
    ],
    facts: [{ label: 'Community', value: 'Corniche' }],
  },
  {
    slug: 'al-masaood-developments',
    name: 'Al Masaood Developments',
    summary: 'Property arm of the Al Masaood group, behind Azure Al Reem apartments and penthouses and the Al Masaood Tower offices on Hamdan Street.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Masaood Developments is the property development company of the Al Masaood Group, one of Abu Dhabi’s oldest family-owned businesses, which also manages the group’s wider real estate holdings.',
      'Its best-known residential project is Azure Al Reem, a 29-storey waterfront tower in the Shams community of Al Reem Island, completed in 2019. In the city centre it owns the Al Masaood Tower offices on Hamdan Street.',
    ],
    facts: [{ label: 'Parent company', value: 'Al Masaood Group' }],
  },
  {
    slug: 'reem-investments',
    name: 'Reem Investments',
    summary: 'Abu Dhabi developer and investor, with the Rawdhat residential buildings among its projects.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Reem Investments is one of the three original master developers of Al Reem Island, responsible for about a fifth of the island. Its development arm, Reem Developers, master-planned Najmat Abu Dhabi on the island, building the infrastructure and selling plots to other developers.',
      'On the mainland it planned Rawdhat along Airport Road, where its own residential buildings stand.',
    ],
    facts: [{ label: 'Master plans', value: 'Najmat Abu Dhabi (Al Reem Island), Rawdhat' }],
  },
  {
    slug: 'rak-properties',
    name: 'RAK Properties',
    summary: 'Ras Al Khaimah developer founded in 2005, known for the Mina Al Arab beachfront community; in Abu Dhabi it has built towers on Al Reem Island, including Julphar Residence.',
    partner: false,
    founded: 2005,
    headquarters: 'Ras Al Khaimah',
    about: [
      'RAK Properties was founded in Ras Al Khaimah in 2005 and builds homes, hotels and retail. At home its best-known community is Mina Al Arab, with villa neighbourhoods such as Marbella, Bermuda and Granada and apartment buildings including Gateway Residences and Lagoon Views.',
      'In Abu Dhabi its projects sit on Al Reem Island: RAK Tower, a 43-storey residential building with apartments, duplexes and penthouses, and Julphar Residence.',
    ],
    facts: [
      { label: 'Share capital', value: 'AED 2 billion' },
      { label: 'Abu Dhabi community', value: 'Al Reem Island' },
    ],
  },
  {
    slug: 'national-investment-corporation',
    name: 'National Investment Corporation',
    summary: 'Abu Dhabi investment company founded in 1999, developer of Fairmont Marina Residences on Marina Island.',
    partner: false,
    founded: 1999,
    headquarters: 'Abu Dhabi',
    about: [
      'National Investment Corporation (NIC) was established in 1999 to develop the Breakwater area of Abu Dhabi, now known as Marina Island. Based at Marina Mall, it owns and runs much of the district, including the mall, Marina Office Park and the Marina villas.',
      'Its residential flagship is Fairmont Marina Residences, a 39-storey tower of serviced apartments beside Marina Mall, part of a mixed-use development with the Fairmont Marina Abu Dhabi resort.',
    ],
    facts: [{ label: 'Holdings', value: 'Marina Mall, Marina Office Park, Fairmont Marina Abu Dhabi' }],
  },
  {
    slug: 'profile-group-properties',
    name: 'Profile Group Properties',
    summary: 'Developer founded in 2005, behind Marina Heights, an apartment and penthouse tower on Al Reem Island.',
    partner: false,
    founded: 2005,
    headquarters: 'Abu Dhabi',
    about: [
      'Profile Group Properties was established in Abu Dhabi in 2005. With the launch of Marina Heights in 2006, it was among the first developers to offer homes on Al Reem Island to buyers of every nationality.',
      'Marina Heights is a pair of residential towers in Tamouh’s Marina Square, with more than 700 apartments and a handful of penthouses between them.',
    ],
  },
  {
    slug: 'sdic',
    name: 'SDIC',
    summary: 'Saadiyat Development and Investment Company, developer of Hidd Al Saadiyat, a villa community on Saadiyat Island.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Saadiyat Development and Investment Company (SDIC) is the developer of Hidd Al Saadiyat, a beachfront residential community covering around 1.5 million square metres, with some seven kilometres of beach on Saadiyat Island.',
      'It has since added Qaryat Al Hidd, a 160,000-square-metre extension of the community. Buyers can finance through home-loan agreements SDIC has signed with local banks.',
    ],
    facts: [{ label: 'Community', value: 'Hidd Al Saadiyat, Saadiyat Island' }],
  },
  {
    slug: 'esk-investments',
    name: 'ESK Investments',
    summary: 'Developer of Ajwan Towers, an apartment development on Saadiyat Island.',
    partner: false,
    founded: 2009,
    headquarters: 'Abu Dhabi',
    about: [
      'ESK Investments is a privately held Abu Dhabi developer, established in 2009, that keeps a low profile and concentrates on a small number of projects.',
      'Its flagship is Ajwan Towers in the Saadiyat Cultural District, three mid-rise apartment buildings, completed in 2024, near the island’s museums and beaches.',
    ],
  },
  {
    slug: 'tiger-group',
    name: 'Tiger Group',
    summary: 'UAE developer and contractor founded in 1976, whose Abu Dhabi project is Renad Tower, an apartment building on Al Reem Island.',
    partner: false,
    founded: 1976,
    about: [
      'Tiger Group was founded in 1976 as a construction company and moved into real estate development in 1996. It has since built tens of thousands of apartments across the UAE, mainly in Sharjah and Dubai, and is one of the region’s largest family-owned developers.',
      'Its towers are mostly mid-market apartment buildings. In Abu Dhabi it built Renad Tower on Al Reem Island, and in Dubai it is behind the planned Tiger Sky Tower.',
    ],
  },
  {
    slug: 'dhabi-contracting',
    name: 'Dhabi Contracting',
    summary: 'Abu Dhabi contractor and developer founded in 1983, behind Jamam Residence, apartments and duplexes on Al Raha Beach.',
    partner: false,
    founded: 1983,
    headquarters: 'Abu Dhabi',
    about: [
      'Dhabi Contracting was founded in Abu Dhabi in 1983 and is one of the emirate’s established general contractors, delivering turnkey buildings with in-house civil, mechanical and electrical teams.',
      'It also develops its own projects. Jamam Residence is a 10-storey building of apartments and duplexes on Al Raha Beach, completed in 2018.',
    ],
  },
  {
    slug: 'ams-real-estate-management',
    name: 'AMS Real Estate Management',
    summary: 'Abu Dhabi firm founded in 1999, developer of Murjan Al Saadiyat, villas and townhouses on Saadiyat Island.',
    partner: false,
    founded: 1999,
    headquarters: 'Abu Dhabi',
    about: [
      'AMS Real Estate Management is an Abu Dhabi property company, established in 1999, that manages real estate and develops its own residential projects.',
      'Its development arm launched Murjan Al Saadiyat, a gated community of around 60 villas and townhouses in a beachfront part of Saadiyat Island.',
    ],
  },
  {
    slug: 'diamond-developers',
    name: 'Diamond Developers',
    summary: 'Developer founded in 2003 and known for sustainable communities; with Aldar it is building The Sustainable City on Yas Island.',
    partner: false,
    founded: 2003,
    about: [
      'Diamond Developers was co-founded in 2003 by Faris Saeed and architect Wassim Aldouni, and now sits within SEE Holding. It is best known for The Sustainable City in Dubai, a net-zero-energy community planned around solar power, shared green space and car-free streets.',
      'It has repeated the model in Sharjah with Shurooq and on Yas Island in Abu Dhabi, where The Sustainable City adds apartments and townhouses built to the same standards.',
    ],
    facts: [
      { label: 'Parent company', value: 'SEE Holding' },
      { label: 'Abu Dhabi project', value: 'The Sustainable City, Yas Island (with Aldar)' },
    ],
  },
  {
    slug: 'baraka',
    name: 'Baraka Real Estate Development',
    summary: 'Developer of The Bay Residence 2 on Yas Island, with apartments, penthouses and townhouses.',
    partner: false,
    founded: 2021,
    headquarters: 'Abu Dhabi',
    about: [
      'Baraka Real Estate Development is an Abu Dhabi company set up in 2021 as a joint venture between Bin Ham Properties and Caphy Properties, with a focus on Yas Island’s freehold market.',
      'Its project is The Bay Residence on Yas Bay, a waterfront development of apartments, penthouses and townhouses released in phases, with a second phase under way since 2024.',
    ],
    facts: [{ label: 'Owners', value: 'Bin Ham Properties, Caphy Properties' }],
  },
  {
    slug: 'mesab-limited',
    name: 'Mesab Limited',
    summary: 'Developer founded in 2015, behind Park View at Al Reem, an apartment building on Al Reem Island.',
    partner: false,
    founded: 2015,
    about: [
      'Mesab Limited is a licensed sub-developer in Abu Dhabi, building single projects within the island master plans.',
      'Its project, Park View at Al Reem, is a 35-storey tower in the Shams community of Al Reem Island with around 230 two- and three-bedroom apartments.',
    ],
  },
  {
    slug: 'siadah',
    name: 'Siadah Development',
    summary: 'Masdar City developer founded in 2018, building energy-efficient apartments: Al Mahra Residence in Masdar City and Yas Beach Residence on Yas Island.',
    partner: false,
    founded: 2018,
    headquarters: 'Masdar City, Abu Dhabi',
    about: [
      'Siadah Development was set up in 2018 and is based in Masdar City. Its buildings lean on efficiency measures such as rooftop solar, which it puts at up to 40% of residents’ energy use.',
      'Al Mahra Residence is two eight-storey buildings with around 300 studios, apartments and duplexes in Masdar City. Yas Beach Residence is an eleven-storey building on Yas Island with direct access to the waterfront.',
    ],
    facts: [{ label: 'Communities', value: 'Masdar City, Yas Island' }],
  },
  {
    slug: 'gefinor-properties',
    name: 'Gefinor Properties',
    summary: 'Long-established Lebanese-founded group whose Abu Dhabi release is Canal by M on Al Reem Island, developed with By M Holding.',
    partner: false,
    about: [
      'Gefinor traces its roots to Beirut in 1961 and has worked on real estate in Lebanon and the UAE, often together with By M Holding.',
      'In Abu Dhabi its flagship is Canal by M, a residential project on Al Reem Island with two- to four-bedroom homes.',
    ],
  },
  {
    slug: 'miral',
    name: 'Miral',
    summary: 'Abu Dhabi developer founded in 2011, behind Yas Island’s attractions — Ferrari World, Warner Bros. World, Yas Waterworld and SeaWorld — and the Yas Bay waterfront.',
    partner: false,
    founded: 2011,
    headquarters: 'Abu Dhabi',
    about: [
      'Miral develops, owns and manages the destinations that made Yas Island a leisure district: Ferrari World Abu Dhabi, Warner Bros. World Abu Dhabi, Yas Waterworld, the CLYMB climbing centre and SeaWorld Abu Dhabi. It also delivered Qasr Al Watan at the Presidential Palace.',
      'Its residential work is on Yas Island too. Yas Bay is a waterfront district of low and mid-rise buildings with studios to three-bedroom apartments, and Yas Village is a neighbourhood of mid-rise buildings around a park.',
    ],
    facts: [
      { label: 'Communities', value: 'Yas Island, Yas Bay' },
      { label: 'Destinations', value: 'Ferrari World, Warner Bros. World, Yas Waterworld, SeaWorld Abu Dhabi' },
    ],
  },

  // Developers of projects brought in by `pnpm import:abu-dhabi`, which creates
  // them under these slugs. Researched separately, written fresh from the facts.
  {
    slug: 'burtville-developments',
    name: 'Burtville Developments',
    summary: 'Abu Dhabi developer of mid-rise residential projects in Masdar City, Yas Bay, Al Raha Beach and Al Reem Island, including Bab Al Qasr Garden Residence 65.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Burtville Developments is an Abu Dhabi developer, led by CEO Islam Suleiman, with a portfolio of residential projects across Masdar City, Yas Bay, Al Raha Beach and Al Reem Island. It has made a point of keeping construction ahead of schedule, and has already handed over completed buildings.',
      'In Masdar City it is building Bab Al Qasr Garden Residence 65, three buildings with around 400 homes opposite Masdar City Central Park, alongside Bab Al Qasr Resort Residence.',
    ],
    facts: [{ label: 'Communities', value: 'Masdar City, Yas Bay, Al Raha Beach, Al Reem Island' }],
  },
  {
    slug: 'cosmo-developments',
    name: 'Cosmo Developments',
    summary: 'Abu Dhabi developer behind Brabus Island on Al Raha Beach, a waterfront community of villas, townhouses and apartments branded by the German car tuner Brabus.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Cosmo Developments is an Abu Dhabi developer associated with the Reportage group and Flag Holding. Its first project carries the name of Brabus, the German luxury car tuner.',
      'Brabus Island sits in the Al Seef district of Al Raha Beach, and is being built in chapters: apartments and penthouses first, then a collection of villas and townhouses along the water.',
    ],
  },
  {
    slug: 'cosmo-flag-development',
    name: 'Cosmo Flag Development',
    summary: 'Development vehicle of Cosmo and Flag Holding, set up to build the Brabus Island apartments on Al Raha Beach.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Cosmo Flag Development is the partnership between the Cosmo brand and Flag Holding, an Abu Dhabi investment house, formed for the Brabus Island project.',
      'Through it the partners are building the apartment and penthouse buildings of Brabus Island in the Al Seef district of Al Raha Beach, while the villas are released by Cosmo Developments.',
    ],
    facts: [{ label: 'Partners', value: 'Cosmo, Flag Holding' }],
  },
  {
    slug: 'deyaar-development',
    name: 'Deyaar Development',
    summary: 'Dubai-listed developer founded in 2002 and majority-owned by Dubai Islamic Bank, with Rivage on Al Reem Island as its Abu Dhabi release.',
    partner: false,
    founded: 2002,
    headquarters: 'Dubai',
    about: [
      'Deyaar Development was founded in 2002 and is listed on the Dubai Financial Market. Majority-owned by Dubai Islamic Bank, it develops, sells and manages residential and commercial property, with buildings in Business Bay, Dubai Marina, Al Barsha, Jumeirah Lake Towers and Dubai Silicon Oasis.',
      'In Abu Dhabi it has released Rivage on Al Reem Island, with apartments, duplexes and penthouses.',
    ],
    facts: [
      { label: 'Listing', value: 'Dubai Financial Market' },
      { label: 'Majority owner', value: 'Dubai Islamic Bank' },
    ],
  },
  {
    slug: 'dhb-holding',
    name: 'DHB Holding',
    summary: 'UAE developer with homes in Saudi Arabia and villas on Palm Jumeirah, whose first Abu Dhabi project is Opula Residences on Yas Bay.',
    partner: false,
    about: [
      'DHB Holding is a UAE real estate group whose earlier work includes housing in Saudi Arabia and beachfront villas on Palm Jumeirah in Dubai.',
      'Its first Abu Dhabi project is Opula Residences on Yas Bay, around 190 homes from studios to penthouses and townhouses, sold through Betterhomes.',
    ],
  },
  {
    slug: 'emirates-development',
    name: 'Emirates Developments',
    summary: 'UAE developer of branded homes, behind Hilton Residences on the Al Raha Beach waterfront.',
    partner: false,
    about: [
      'Emirates Developments is a UAE developer that concentrates on premium branded residences.',
      'Its Abu Dhabi project is Hilton Residences on the Al Raha Beach waterfront, facing Yas Island, with apartments, townhouses and penthouses.',
    ],
  },
  {
    slug: 'esnad-management',
    name: 'Esnad Management',
    summary: 'Abu Dhabi developer of Vista Del Mar, a boutique residential building of about 90 homes on Yas Island.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Esnad Management is the Abu Dhabi developer of Vista Del Mar on Yas Island.',
      'Vista Del Mar is a building of around 90 homes from one-bedroom apartments upwards, sold off-plan with a 40/60 payment plan.',
    ],
  },
  {
    slug: 'ict',
    name: 'ICT Real Estate Development',
    summary: 'Development arm of International Capital Trading, behind Nation Towers and the St. Regis Abu Dhabi, and now Luluat Marina on Al Raha Beach.',
    partner: false,
    founded: 2007,
    headquarters: 'Abu Dhabi',
    about: [
      'ICT Real Estate Development (ICTReD) is the development arm of International Capital Trading, a private Abu Dhabi company founded in 2007. Its portfolio includes Nation Towers and the St. Regis Abu Dhabi on the Corniche, Al Bateen Gardens and Marasy.',
      'On Luluat Al Raha Island, off Al Raha Beach, it is building Luluat Marina, apartments and duplexes in the island’s Marina District.',
    ],
    facts: [{ label: 'Parent company', value: 'International Capital Trading' }],
  },
  {
    slug: 'mered',
    name: 'MERED',
    summary: 'International developer behind Riviera Residences, designed by Herzog & de Meuron, on the Al Reem Island waterfront.',
    partner: false,
    about: [
      'MERED is an international real estate developer, based in the UAE and led by CEO Michael Belton.',
      'In Abu Dhabi it is building Riviera Residences on the Al Reem Island waterfront, designed by Herzog & de Meuron, with more than 400 apartments and about a dozen bay villas. Buyers visit a floating sales gallery, the first in the capital.',
    ],
    facts: [{ label: 'Architect', value: 'Herzog & de Meuron (Riviera Residences)' }],
  },
  {
    slug: 'object-1',
    name: 'Object 1',
    summary: 'Dubai developer of design-led residential buildings, whose first Abu Dhabi project is A1LA Residence on Al Reem Island.',
    partner: false,
    headquarters: 'Dubai',
    about: [
      'Object 1 is a Dubai developer known for contemporary, design-led apartment buildings. It entered Abu Dhabi by buying four waterfront plots on Al Reem Island, totalling more than two million square feet.',
      'Its first building there is A1LA Residence, a 17-storey tower of 171 apartments and duplexes with canal and sea views.',
    ],
  },
  {
    slug: 'ora-developers',
    name: 'ORA Developers',
    summary: 'Naguib Sawiris’s developer of large master-planned communities, whose first UAE project is Bayn, a waterfront community in Ghantoot.',
    partner: false,
    about: [
      'ORA Developers is chaired by Egyptian businessman Naguib Sawiris and builds large master-planned communities, with projects in Egypt, Cyprus, Greece, Grenada, Pakistan and Iraq.',
      'Bayn in Ghantoot, between Abu Dhabi and Dubai, is its first project in the UAE: a beachfront masterplan of villas and homes in an investment zone open to all nationalities. In 2026 ORA doubled its land there to 9.6 million square metres.',
    ],
    facts: [{ label: 'Chairman', value: 'Naguib Sawiris' }],
  },
  {
    slug: 'royal-development-holding',
    name: 'Royal Development Holding',
    summary: 'Abu Dhabi developer within Emirates Stallions Group, behind Radisson Residences and Seamont Autograph Collection on Al Reem Island and STELLAR by ELIE SAAB on Yas Bay.',
    partner: false,
    headquarters: 'Abu Dhabi',
    about: [
      'Royal Development Holding is the real estate arm of Emirates Stallions Group, which is listed on the Abu Dhabi Securities Exchange and part of International Holding Company. It concentrates on branded residences in the capital.',
      'On Al Reem Island it launched Radisson Residences, the first standalone homes under the Radisson name, and with SAAS Properties it is building Seamont Autograph Collection Residences. On Yas Bay it is behind STELLAR by ELIE SAAB.',
    ],
    facts: [{ label: 'Parent company', value: 'Emirates Stallions Group (IHC)' }],
  },
  {
    slug: 'saas-properties',
    name: 'SAAS Properties',
    summary: 'Family-run Abu Dhabi luxury developer founded in 2019, behind SAAS Heights and hotel-branded towers on Al Reem and Al Maryah Islands.',
    partner: false,
    founded: 2019,
    headquarters: 'Abu Dhabi',
    about: [
      'SAAS Properties is a family-run luxury developer established in 2019 and based on Al Reem Island, with completed buildings in Abu Dhabi and Dubai, among them One Reem, Reem Five and SAAS Hills.',
      'Its current releases pair high-end towers with hotel brands: SAAS Heights and The Ritz-Carlton Residences on Al Reem Island, St. Regis The Residences on Al Maryah Island, and Seamont Autograph Collection Residences with Royal Development Holding.',
    ],
  },
  {
    slug: 'sobha-realty',
    name: 'Sobha Realty',
    summary: 'International developer founded by PNC Menon, known for building everything in-house, whose Abu Dhabi community is Sobha City in Al Bahyah.',
    partner: false,
    founded: 1976,
    headquarters: 'Dubai',
    about: [
      'Sobha Realty grew out of the business PNC Menon founded in Oman in 1976, and entered Dubai in 2003. It is known for designing and building its projects itself, from structure to interiors, and is behind Sobha Hartland and other communities in Dubai.',
      'In Abu Dhabi it is building Sobha City in Al Bahyah, with villas and apartments.',
    ],
    facts: [{ label: 'Founder', value: 'PNC Menon' }],
  },
]

/**
 * Developer logos under seed/assets, by developer slug. Each file has a sidecar
 * naming the page it came from; see assets/lamaison/manifest.json.
 */
export const DEVELOPER_LOGOS: Record<string, string> = {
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
  // From the abu-dhabi.realestate developers index. Gefinor's there is the logo
  // of its Canal by M project rather than of the company, so it is left out.
  mubadala: 'lamaison/developer-mubadala.webp',
  'modon-properties': 'lamaison/developer-modon-properties.webp',
  'radiant-real-estate': 'lamaison/developer-radiant-real-estate.webp',
  'ohana-development': 'lamaison/developer-ohana-development.webp',
  'al-ain-properties': 'lamaison/developer-al-ain-properties.webp',
  tamouh: 'lamaison/developer-tamouh.webp',
  taraf: 'lamaison/developer-taraf.webp',
  'maam-group': 'lamaison/developer-maam-group.webp',
  'al-masaood-developments': 'lamaison/developer-al-masaood-developments.webp',
  'reem-investments': 'lamaison/developer-reem-investments.webp',
  'rak-properties': 'lamaison/developer-rak-properties.webp',
  'national-investment-corporation': 'lamaison/developer-national-investment-corporation.webp',
  'profile-group-properties': 'lamaison/developer-profile-group-properties.webp',
  sdic: 'lamaison/developer-sdic.webp',
  'esk-investments': 'lamaison/developer-esk-investments.webp',
  'tiger-group': 'lamaison/developer-tiger-group.webp',
  'ams-real-estate-management': 'lamaison/developer-ams-real-estate-management.webp',
  'diamond-developers': 'lamaison/developer-diamond-developers.webp',
  baraka: 'lamaison/developer-baraka.webp',
  'mesab-limited': 'lamaison/developer-mesab-limited.webp',
  siadah: 'lamaison/developer-siadah.webp',
  miral: 'lamaison/developer-miral.webp',
  // From each developer's own website, or metropolitan.realestate where it has one.
  // White logos are darkened so they read on the white card (see each sidecar).
  'dhabi-contracting': 'lamaison/developer-dhabi-contracting.webp',
  'burtville-developments': 'lamaison/developer-burtville-developments.webp',
  'cosmo-developments': 'lamaison/developer-cosmo-developments.webp',
  'cosmo-flag-development': 'lamaison/developer-cosmo-flag-development.webp',
  'deyaar-development': 'lamaison/developer-deyaar-development.webp',
  'dhb-holding': 'lamaison/developer-dhb-holding.webp',
  'emirates-development': 'lamaison/developer-emirates-development.webp',
  ict: 'lamaison/developer-ict.webp',
  mered: 'lamaison/developer-mered.webp',
  'object-1': 'lamaison/developer-object-1.webp',
  'ora-developers': 'lamaison/developer-ora-developers.webp',
  'royal-development-holding': 'lamaison/developer-royal-development-holding.webp',
  'saas-properties': 'lamaison/developer-saas-properties.webp',
  'sobha-realty': 'lamaison/developer-sobha-realty.webp',
}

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
