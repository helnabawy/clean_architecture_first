// Browser half of `pnpm sync:abu-dhabi` (see sync-abu-dhabi-realestate.ts).
//
// abu-dhabi.realestate sits behind a Cloudflare challenge that turns away scripted
// clients, so the collecting runs in a normal browser tab on the site instead:
// `pnpm sync:abu-dhabi snippet` copies this file, with the IDs we already hold
// filled in, to the clipboard; paste it into the DevTools console on any
// abu-dhabi.realestate page. It lists every off-plan post through the site's
// WordPress REST API, reads the page of each one we don't have yet, fetches its
// photos, and downloads one adre-bundle-<date>.json for
// `pnpm sync:abu-dhabi ingest <file>`.
//
// The record shape matches data/abu-dhabi-realestate.json (type Scraped in the import).
;(async () => {
  const KNOWN = new Set(/*KNOWN*/ [])
  /** Set to false to keep the bundle in window.__adreBundle without downloading it. */
  const DOWNLOAD = true

  const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim()
  const full = (u) => u && u.replace(/-\d+x\d+(?=\.\w+$)/, '')
  const src = (el) => el && (el.getAttribute('data-src') || el.getAttribute('data-bg') || el.getAttribute('src') || el.style?.backgroundImage?.match(/url\(["']?(.*?)["']?\)/)?.[1])
  const decode = (s) => new DOMParser().parseFromString(s, 'text/html').documentElement.textContent
  const slugify = (s) =>
    s
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  const num = (s) => (s ? Number(s.replace(/,/g, '')) : null)
  const AED_PER_USD = 3.6725

  /** "AED 1.66m", "AED 950k", "USD 3.67M", "AED 2,200,000" → AED; null when "Ask for Price". */
  function money(text) {
    const m = clean(text).match(/(AED|USD|\$)\s*([\d.,]+)\s*(m|mln|million|k)?/i)
    if (!m) return null
    let v = num(m[2]) * (/^m/i.test(m[3] ?? '') ? 1e6 : /k/i.test(m[3] ?? '') ? 1e3 : 1)
    if (/USD|\$/i.test(m[1])) v *= AED_PER_USD
    return Math.round(v / 1000) * 1000 || null
  }
  /** Every square-foot figure in a text ("from 877 sq. ft.", "1,048 - 9,205 sq.ft", "484 to 1,948 sq.ft"). */
  const sqft = (text) =>
    [...clean(text).matchAll(/([\d,]{3,})(?:\s*(?:[-–]|to)\s*([\d,]{3,}))?(?=\s*(?:sq\.?\s*ft|sqft|square feet))/gi)]
      .flatMap((m) => [num(m[1]), num(m[2])])
      .filter((n) => n > 100)
  /** Photos kept per project; galleries can run to 40 renders. */
  const MAX_PHOTOS = 15
  /** "Studio" → 0, "2 bedrooms Apartments" → 2, "4-6BR" → [4, 6]. */
  function bedrooms(text) {
    const t = clean(text)
    const range = t.match(/(\d)\s*[-–]\s*(\d)\s*(?:BR|bed)/i)
    if (range) return [Number(range[1]), Number(range[2])]
    const one = t.match(/(\d)\s*(?:BR|bed)/i)
    if (one) return [Number(one[1]), Number(one[1])]
    return /studio/i.test(t) ? [0, 0] : null
  }

  const TYPES = [
    [/penthouse/i, 'penthouse'],
    [/duplex/i, 'duplex'],
    [/town\s*house/i, 'townhouse'],
    [/villa|mansion/i, 'villa'],
    [/plot|land/i, 'plot'],
    [/office/i, 'office'],
    [/retail|shop/i, 'retail'],
    [/apartment|studio|flat|loft|residence/i, 'apartment'],
  ]
  /** Amenity labels vary per page; map them onto the Projects collection's fixed list. */
  const AMENITIES = [
    [/pool/i, 'pool'],
    [/gym|fitness|crossfit|yoga/i, 'gym'],
    [/beach/i, 'beach-access'],
    [/golf/i, 'golf'],
    [/park|garden|landscap/i, 'parks'],
    [/kid|child|play\s*area|splash/i, 'kids-play'],
    [/retail|shop|restaurant|caf[eé]|dining|mall/i, 'retail'],
    [/club\s*house|residents.?\s*club|lounge/i, 'clubhouse'],
    [/concierge|butler|valet|lobby|reception/i, 'concierge'],
    [/parking|car\s*park/i, 'covered-parking'],
    [/smart/i, 'smart-home'],
    [/sea\s*view|ocean\s*view/i, 'sea-view'],
    [/marina|yacht/i, 'marina'],
    [/school|nursery|education/i, 'schools-nearby'],
    [/mosque/i, 'mosque-nearby'],
    [/jogging|running|cycling|walking\s*track|track/i, 'jogging-track'],
  ]

  async function json(url) {
    const r = await fetch(url, { credentials: 'include' })
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`)
    return { body: await r.json(), pages: Number(r.headers.get('x-wp-totalpages') || 1) }
  }

  /** One post page → a Scraped record, or null for the old page template. */
  function extract(post, doc) {
    const q = (s) => doc.querySelector(s)
    const qa = (s) => [...doc.querySelectorAll(s)]
    if (!q('.project-new-header')) return null
    const t = clean(decode(post.title.rendered))
    const heading = clean(q('.project-new-header__title')?.textContent)
    // "The Canopies Sanctuary by Aldar at Yas Point, Yas Island" / "Buy Apartments in Riviera Residences II by MERED"
    const at = heading.indexOf(t)
    const after = at >= 0 ? heading.slice(at + t.length) : heading
    const table = qa('.project-new-about__table-item').map((e) => [clean(e.querySelector('.project-new-about__table-item-title')?.textContent), clean(e.querySelector('.project-new-about__table-item-params')?.textContent)])
    const dev = after.match(/^\s*by\s+(.+)$/i)?.[1] ?? table.find(([k]) => /developer/i.test(k))?.[1] ?? null
    const header = Object.fromEntries(
      qa('.project-new-header__as-item').map((e) => [clean(e.querySelector('.project-new-header__as-item-title')?.textContent).toLowerCase(), clean(e.querySelector('.project-new-header__as-item-params')?.textContent)]),
    )
    const areaName = clean(q('.project-new-header__location')?.textContent) || null
    const typeEls = qa('.project-new-header__types > *')
    const typeTexts = (typeEls.length ? typeEls : qa('.project-new-header__types')).map((e) => clean(e.textContent))
    const types = [...new Set(typeTexts.flatMap((s) => TYPES.filter(([re]) => re.test(s)).map(([, v]) => v)))]

    const units = qa('.floor-plans__item').map((e) => {
      const [name, size, price] = [...e.querySelectorAll('.floor-plans__item-rowTop-col')].map((c) => clean(c.textContent))
      return [name, bedrooms(name)?.[0] ?? null, sqft(size)[0] ?? null, money(price)]
    })
    const bedRanges = [...table.map(([k, v]) => bedrooms(`${k} ${v}`)), ...units.map((u) => (u[1] === null ? null : [u[1], u[1]]))].filter(Boolean)
    const beds = bedRanges.length ? [Math.min(...bedRanges.map((b) => b[0])), Math.max(...bedRanges.map((b) => b[1]))] : null
    const descText = qa('.project-new-about__desc p').map((p) => p.textContent).join(' ')
    let sizes = [...table.flatMap(([k, v]) => sqft(`${k} ${v}`)), ...units.map((u) => u[2]).filter(Boolean)]
    // Some pages leave the floor plans blank and only give sizes in the write-up.
    if (!sizes.length) sizes = sqft(descText)
    const size = sizes.length ? [Math.min(...sizes), Math.max(...sizes)] : null

    const pay = qa('.payment-plan__col')
      .map((e) => [num(clean(e.querySelector('.payment-plan__col-title')?.textContent).match(/[\d.]+/)?.[0]), clean(e.querySelector('.payment-plan__col-desc')?.textContent)])
      .filter(([p]) => p)
    const amenLabels = qa('.amenities__cloud-item-label, .amenities__item-title').map((e) => clean(e.textContent))
    const amen = AMENITIES.filter(([re]) => amenLabels.some((l) => re.test(l))).map(([, v]) => v)
    const near = qa('.location__info-label')
      .map((e) => {
        const minutes = num(clean(e.querySelector('.location__info-label__blue')?.textContent).match(/\d+/)?.[0])
        const icon = src(e.querySelector('.location__info-label__blue img')) ?? ''
        return [clean(e.querySelector('.location__info-label__text')?.textContent), minutes, /step|walk/i.test(icon) ? 'walk' : 'drive']
      })
      .filter(([place, minutes]) => place && minutes)
    const faq = qa('.faq-offplan__item').map((e) => [clean(e.querySelector('.faq-offplan__title')?.textContent), clean(e.querySelector('.faq-offplan__answer')?.textContent)]).filter(([a, b]) => a && b)
    const permit = qa('.project-new-header-bottom__info-item').map((e) => clean(e.textContent).match(/project number:\s*([\w-]+)/i)?.[1]).find(Boolean) ?? null

    // Photos: the header render, the gallery, then amenity shots; never the site's chrome or other projects.
    const imgs = [full(src(q('.project-new-header__bg')))]
    qa('.project-new-gallery__item').forEach((a) => imgs.push(full(a.getAttribute('href')) || full(src(a.querySelector('img')))))
    qa('.amenities__item-image').forEach((i) => imgs.push(full(src(i))))
    const photos = [...new Set(imgs.filter((u) => u && /wp-content\/uploads\/.+\.(webp|jpe?g|png)$/i.test(u)))].slice(0, MAX_PHOTOS)

    const record = {
      id: post.id,
      t,
      src: post.link,
      area: [areaName ?? '', slugify(areaName ?? '')],
      dev,
      price: money(header['starting price']) ?? (units.some((u) => u[3]) ? Math.min(...units.filter((u) => u[3]).map((u) => u[3])) : null),
      hand: header['handover'] || null,
      permit,
      types,
      beds,
      size,
      sum: q('meta[name="description"]')?.content?.trim() || null,
      h: clean(q('.project-new-about__title')?.textContent) || null,
      desc: qa('.project-new-about__desc p').map((p) => clean(p.textContent)).filter(Boolean),
      units,
      pay,
      amen,
      near,
      faq,
      cover: photos[0] ?? null,
    }
    return { record, photos }
  }

  const toBase64 = (blob) =>
    new Promise((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result).split(',')[1])
      r.onerror = rej
      r.readAsDataURL(blob)
    })

  // 1. Every off-plan post, newest first.
  const posts = []
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await json(`/wp-json/wp/v2/offplan?per_page=100&page=${page}&_fields=id,link,title,modified&orderby=date&order=desc`)
    pages = res.pages
    posts.push(...res.body)
  }
  const fresh = posts.filter((p) => !KNOWN.has(p.id))
  console.log(`abu-dhabi.realestate: ${posts.length} off-plan posts, ${fresh.length} new`)

  // 2. Read each new page and fetch its photos.
  const projects = []
  const skipped = []
  for (const post of fresh) {
    try {
      const html = await (await fetch(post.link, { credentials: 'include' })).text()
      const got = extract(post, new DOMParser().parseFromString(html, 'text/html'))
      if (!got) {
        skipped.push({ id: post.id, title: decode(post.title.rendered), reason: 'old page template' })
        continue
      }
      const photos = []
      for (const url of got.photos) {
        const r = await fetch(url)
        if (!r.ok || !/^image\//.test(r.headers.get('content-type') ?? '')) continue
        photos.push({ src: url, data: await toBase64(await r.blob()) })
        await new Promise((ok) => setTimeout(ok, 250))
      }
      projects.push({ record: got.record, photos })
      console.log(`  ${got.record.t}: ${photos.length} photos`)
    } catch (err) {
      skipped.push({ id: post.id, title: decode(post.title.rendered), reason: String(err) })
    }
    await new Promise((ok) => setTimeout(ok, 500))
  }

  const bundle = { collectedAt: new Date().toISOString(), total: posts.length, ids: posts.map((p) => p.id), projects, skipped }
  window.__adreBundle = bundle
  if (skipped.length) console.warn('skipped', skipped)
  if (DOWNLOAD) {
    const blob = new Blob([JSON.stringify(bundle)], { type: 'application/json' })
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `adre-bundle-${bundle.collectedAt.slice(0, 10)}.json` }).click()
  }
  console.log(`Collected ${projects.length} new projects${DOWNLOAD ? ' → adre-bundle download' : ' → window.__adreBundle'}`)
})()
