import { chromium } from '@playwright/test'
const out = process.argv[2]
const b = await chromium.launch()
for (const [name, path, w, h, full] of [['d','/blog',1440,900,true],['m','/blog',390,844,false],['ar','/ar/blog',1440,900,false],['f','/blog?category=location',1440,900,false]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  await p.goto('http://localhost:3001' + path, { waitUntil: 'networkidle', timeout: 120000 })
  await p.waitForTimeout(500)
  if (name === 'm') { await p.screenshot({ path: `${out}/v2-m1.png` }); await p.evaluate(() => window.scrollTo(0, document.querySelector('.blog__recent').offsetTop - 20)); await p.screenshot({ path: `${out}/v2-m2.png` }) }
  else await p.screenshot({ path: `${out}/v2-${name}.png`, fullPage: full, clip: full ? { x: 0, y: 0, width: w, height: 2000 } : undefined })
  await p.close()
}
await b.close()
