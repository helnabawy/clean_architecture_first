import { chromium } from '@playwright/test'
const [out, tag, ...paths] = process.argv.slice(2)
const b = await chromium.launch()
for (const path of paths) for (const [vp, w, h] of [['d',1440,900],['m',390,844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  await p.goto('http://localhost:3001' + path, { waitUntil: 'networkidle', timeout: 120000 })
  await p.waitForTimeout(500)
  const name = path.replace(/\W+/g, '_').slice(0, 30)
  await p.screenshot({ path: `${out}/${tag}-${name}-${vp}.png`, fullPage: true })
  await p.close()
}
await b.close()
