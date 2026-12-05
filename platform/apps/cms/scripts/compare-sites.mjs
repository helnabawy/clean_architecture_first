#!/usr/bin/env node
/**
 * Checks that a new deployment serves the same site as the old one. Reads the old site's sitemap,
 * requests every page from both, and compares status, <title> and <h1>. Then loads each image the
 * new pages use through the new site, which proves the whole chain: site → CMS → bucket.
 * Read-only; needs no dependencies.
 *
 *   node scripts/compare-sites.mjs https://lamaison-re.com https://new.lamaison-re.com [--limit 50] [--no-images]
 */
const args = process.argv.slice(2)
const [oldOrigin, newOrigin] = args.filter((a) => /^https?:\/\//.test(a)).map((a) => a.replace(/\/$/, ''))
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity
const checkImages = !args.includes('--no-images')
if (!oldOrigin || !newOrigin) {
  console.error('Usage: node scripts/compare-sites.mjs <old origin> <new origin> [--limit N] [--no-images]')
  process.exit(2)
}

const get = (url) => fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(60_000), headers: { 'user-agent': 'site-compare' } })
const text = (html, tag) =>
  (html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

async function pool(items, size, work) {
  let next = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) await work(items[next++])
    }),
  )
}

const sitemap = await (await get(`${oldOrigin}/sitemap.xml`)).text()
const paths = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))].slice(0, limit)
if (!paths.length) {
  console.error(`No pages found in ${oldOrigin}/sitemap.xml`)
  process.exit(1)
}
console.log(`Comparing ${paths.length} pages: ${oldOrigin} → ${newOrigin}`)

const problems = []
const images = new Map()
let done = 0
await pool(paths, 4, async (path) => {
  try {
    const [a, b] = await Promise.all([get(oldOrigin + path), get(newOrigin + path)])
    const [oldHtml, newHtml] = await Promise.all([a.text(), b.text()])
    if (a.status !== b.status) problems.push(`${path}: status ${a.status} on old, ${b.status} on new`)
    else if (text(oldHtml, 'title') !== text(newHtml, 'title')) problems.push(`${path}: title differs ("${text(oldHtml, 'title')}" vs "${text(newHtml, 'title')}")`)
    else if (text(oldHtml, 'h1') !== text(newHtml, 'h1')) problems.push(`${path}: heading differs ("${text(oldHtml, 'h1')}" vs "${text(newHtml, 'h1')}")`)
    for (const m of newHtml.matchAll(/\/_next\/image\?url=([^&"\s]+)&(?:amp;)?w=(\d+)&(?:amp;)?q=(\d+)/g)) {
      if (!images.has(m[1])) images.set(m[1], { src: `/_next/image?url=${m[1]}&w=${m[2]}&q=${m[3]}`, page: path })
    }
  } catch (err) {
    problems.push(`${path}: ${String(err)}`)
  }
  if (++done % 50 === 0) console.log(`  ${done}/${paths.length} pages`)
})

let imagesChecked = 0
if (checkImages) {
  console.log(`Loading ${images.size} images through ${newOrigin}`)
  await pool([...images.values()], 4, async ({ src, page }) => {
    try {
      const res = await get(newOrigin + src)
      await res.arrayBuffer()
      if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) {
        problems.push(`image on ${page}: ${res.status} for ${decodeURIComponent(src.split('url=')[1].split('&')[0])}`)
      }
    } catch (err) {
      problems.push(`image on ${page}: ${String(err)}`)
    }
    if (++imagesChecked % 100 === 0) console.log(`  ${imagesChecked}/${images.size} images`)
  })
}

for (const p of problems.slice(0, 60)) console.log(`✗ ${p}`)
if (problems.length > 60) console.log(`… and ${problems.length - 60} more`)
console.log(
  problems.length
    ? `\n${problems.length} problem(s) across ${paths.length} pages and ${imagesChecked} images.`
    : `\nAll ${paths.length} pages match${checkImages ? `, and all ${imagesChecked} images load` : ''}.`,
)
process.exit(problems.length ? 1 : 0)
