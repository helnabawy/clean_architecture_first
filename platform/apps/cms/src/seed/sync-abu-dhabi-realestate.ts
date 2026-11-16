/**
 * Brings new off-plan projects from abu-dhabi.realestate onto a La Maison site.
 *
 * The source sits behind a Cloudflare challenge that refuses scripted clients,
 * so collecting runs in a real browser tab (abu-dhabi-collector.js) and this
 * script does the rest:
 *
 *   1. pnpm sync:abu-dhabi snippet
 *        Copies the collector, primed with the post IDs we already hold, to the
 *        clipboard. Paste it into the DevTools console on any abu-dhabi.realestate
 *        page; it downloads adre-bundle-<date>.json with the new projects and photos.
 *   2. pnpm sync:abu-dhabi ingest ~/Downloads/adre-bundle-<date>.json [--production | --staging] [--dry-run]
 *        Adds the new records to data/abu-dhabi-realestate.json, saves their photos
 *        as 1600px WebP in data/abu-dhabi-realestate-images/<id>/, then runs the
 *        import (import-abu-dhabi-realestate.ts) with photos on: locally by default,
 *        or against staging / production. The import only creates projects that
 *        pass its publishing rules and leaves every existing slug alone.
 *
 * Remote targets read their credentials from an env file (--env-file, default
 * .env.prod-backup.local for production) and still go through the import's own
 * IMPORT_TARGET / IMPORT_CONFIRM_PRODUCTION guard.
 */
import { spawnSync } from 'child_process'
import { existsSync } from 'fs'
import { mkdir, readFile, writeFile } from 'fs/promises'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const CMS = path.resolve(HERE, '../..')
const DATA = path.join(HERE, 'data', 'abu-dhabi-realestate.json')
const IMAGES = path.join(HERE, 'data', 'abu-dhabi-realestate-images')
const COLLECTOR = path.join(HERE, 'abu-dhabi-collector.js')

type Record = { id: number; t: string; area: [string, string]; [key: string]: unknown }
type Bundle = { collectedAt: string; total: number; ids: number[]; projects: { record: Record; photos: { src: string; data: string }[] }[]; skipped: { id: number; title: string; reason: string }[] }

const args = process.argv.slice(2)
// Not `payload run`: it swallows --flags, which would turn --production into a silent local run.
const FLAGS = new Set(['--production', '--staging', '--dry-run', '--env-file'])
const unknown = args.filter((a) => a.startsWith('--') && !FLAGS.has(a))
if (unknown.length) {
  console.error(`Unknown option ${unknown.join(', ')}`)
  process.exit(1)
}
const flag = (name: string) => args.includes(`--${name}`)
const option = (name: string) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const positional = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.match(/^--(env-file)$/))

const readData = async () => JSON.parse(await readFile(DATA, 'utf8')) as Record[]

async function snippet() {
  const known = (await readData()).map((p) => p.id)
  const code = (await readFile(COLLECTOR, 'utf8')).replace('/*KNOWN*/ []', JSON.stringify(known))
  const out = path.join(os.tmpdir(), 'adre-collector.js')
  await writeFile(out, code)
  const copied = process.platform === 'darwin' && spawnSync('pbcopy', { input: code }).status === 0
  console.log(`Collector primed with ${known.length} known projects → ${out}${copied ? ' (copied to the clipboard)' : ''}`)
  console.log('Paste it into the DevTools console on https://abu-dhabi.realestate/projects/, then run:')
  console.log('  pnpm sync:abu-dhabi ingest ~/Downloads/adre-bundle-<date>.json --production')
}

/** Env files here are not always shell-sourceable (unquoted spaces), so parse them by hand. */
async function envFile(file: string) {
  const env: { [k: string]: string } = {}
  for (const raw of (await readFile(file, 'utf8')).split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#') || !line.includes('=')) continue
    const at = line.indexOf('=')
    let value = line.slice(at + 1).trim()
    if (value.length > 1 && value[0] === value.at(-1) && `"'`.includes(value[0]!)) value = value.slice(1, -1)
    env[line.slice(0, at).trim()] = value
  }
  return env
}

async function ingest(bundlePath: string) {
  const bundle = JSON.parse(await readFile(bundlePath, 'utf8')) as Bundle
  const data = await readData()
  const have = new Set(data.map((p) => p.id))
  const fresh = bundle.projects.filter((p) => !have.has(p.record.id) && p.record.area[0])
  console.log(`Bundle from ${bundle.collectedAt}: ${bundle.projects.length} collected, ${fresh.length} new to the dataset`)
  for (const s of bundle.skipped ?? []) console.warn(`  skipped by the collector: ${s.title} (${s.id}): ${s.reason}`)
  const gone = data.filter((p) => bundle.ids?.length && !bundle.ids.includes(p.id))
  if (gone.length) console.warn(`  no longer on the source (left as they are): ${gone.map((p) => p.t).join(', ')}`)

  const dryRun = flag('dry-run')
  for (const { record, photos } of fresh) {
    const dir = path.join(IMAGES, String(record.id))
    const sources: { file: string; src: string; w?: number; h?: number }[] = []
    if (!dryRun) await mkdir(dir, { recursive: true })
    for (const [i, photo] of photos.entries()) {
      try {
        const { data: webp, info } = await sharp(Buffer.from(photo.data, 'base64'))
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer({ resolveWithObject: true })
        const file = `${i + 1}.webp`
        if (!dryRun) await writeFile(path.join(dir, file), webp)
        sources.push({ file, src: photo.src, w: info.width, h: info.height })
      } catch (err) {
        console.warn(`  ${record.t}: unreadable photo ${photo.src} (${err instanceof Error ? err.message : err})`)
      }
    }
    if (!dryRun) await writeFile(path.join(dir, 'sources.json'), JSON.stringify(sources, null, 1))
    console.log(`  + ${record.t} (${record.id}) · ${record.area[0]} · ${String(record.hand ?? 'TBA')} · ${sources.length} photos`)
  }
  if (dryRun) return console.log('Dry run: nothing written.')
  // Newest first, like the source; the import writes oldest first.
  if (fresh.length) await writeFile(DATA, JSON.stringify([...fresh.map((p) => p.record), ...data], null, 1))

  const target = flag('production') ? 'production' : flag('staging') ? 'staging' : 'local'
  const env: NodeJS.ProcessEnv = { ...process.env, IMPORT_PHOTOS: 'yes' }
  if (target !== 'local') {
    const file = option('env-file') ?? (target === 'production' ? '.env.prod-backup.local' : undefined)
    const resolved = file && path.resolve(CMS, file)
    if (!resolved || !existsSync(resolved)) throw new Error(`--${target} needs --env-file <file> with that database's DATABASE_URL, BLOB_READ_WRITE_TOKEN, LANDING_URL and REVALIDATE_SECRET`)
    Object.assign(env, await envFile(resolved), {
      APP_ENV: target,
      ALLOW_REMOTE_DB: 'true',
      IMPORT_TARGET: target,
      ...(target === 'production' ? { IMPORT_CONFIRM_PRODUCTION: 'yes' } : {}),
    })
  }
  console.log(`Running the import → ${target}`)
  const run = spawnSync('pnpm', ['import:abu-dhabi'], { cwd: CMS, env, stdio: 'inherit' })
  process.exit(run.status ?? 1)
}

const [command, file] = positional
if (command === 'snippet') await snippet()
else if (command === 'ingest' && file) await ingest(path.resolve(file))
else {
  console.error('Usage: pnpm sync:abu-dhabi snippet\n       pnpm sync:abu-dhabi ingest <bundle.json> [--production | --staging] [--env-file <file>] [--dry-run]')
  process.exit(1)
}
process.exit(0)
