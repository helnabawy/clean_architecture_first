/**
 * Re-uploads the saved abu-dhabi.realestate photos of the given projects and
 * points their cover and gallery at the new uploads, then deletes the old media.
 * For photos stored while the Vercel Blob adapter mixed up suffixed file names
 * (the original ended up as a resized copy and the sizes 404'd).
 *
 * REUPLOAD_SLUGS=a,b pnpm payload run src/seed/reupload-project-photos.ts
 * Remote databases need IMPORT_TARGET / IMPORT_CONFIRM_PRODUCTION like the import.
 */
import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '@payload-config'
import { isLocalDatabase } from '@/lib/env'

const ctx = { disableRevalidate: true }
const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data')
const IMAGES = path.join(DATA, 'abu-dhabi-realestate-images')

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Same de-duplication as the import (see photoKey there). */
const photoKey = (src: string) =>
  path
    .basename(src)
    .replace(/\.\w+$/, '')
    .replace(/-\d+x\d+$/, '')
    .replace(/-scaled$/, '')
    .replace(/-\d$/, '')

if (!isLocalDatabase() && !(process.env.IMPORT_TARGET === 'production' && process.env.IMPORT_CONFIRM_PRODUCTION === 'yes') && process.env.IMPORT_TARGET !== 'staging') {
  console.error('Refusing a remote database without IMPORT_TARGET.')
  process.exit(1)
}

const slugs = (process.env.REUPLOAD_SLUGS ?? '').split(',').filter(Boolean)
const scraped = JSON.parse(await readFile(path.join(DATA, 'abu-dhabi-realestate.json'), 'utf8')) as { id: number; t: string }[]
const payload = await getPayload({ config })
const tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, limit: 1 })).docs[0]!

for (const slug of slugs) {
  const source = scraped.find((p) => slugify(p.t) === slug)
  const project = (await payload.find({ collection: 'projects', where: { tenant: { equals: tenant.id }, slug: { equals: slug } }, limit: 1, depth: 0, draft: true })).docs[0]
  if (!source || !project) {
    payload.logger.error(`${slug}: ${source ? 'no project' : 'not in the scrape'}`)
    continue
  }
  const current = [project.cover, ...(project.gallery ?? [])].map((m) => (typeof m === 'object' && m ? m.id : m)).filter((m): m is number => typeof m === 'number')
  const currentDocs = await Promise.all(current.map((id) => payload.findByID({ collection: 'media', id, depth: 0 }).catch(() => null)))
  // An editor may have changed the photos since the import; leave those projects alone.
  if (!current.length || currentDocs.some((m) => !m?.filename?.startsWith(`adre-${source.id}-`))) {
    payload.logger.warn(`${slug}: cover or gallery holds media the import did not upload; skipped`)
    continue
  }
  const seen = new Set<string>()
  const photos = (JSON.parse(await readFile(path.join(IMAGES, String(source.id), 'sources.json'), 'utf8')) as { file: string; src: string }[]).filter(
    (p) => !seen.has(photoKey(p.src)) && seen.add(photoKey(p.src)),
  )
  const ids: number[] = []
  for (const [i, photo] of photos.entries()) {
    const data = await readFile(path.join(IMAGES, String(source.id), photo.file))
    const doc = await payload.create({
      collection: 'media',
      data: { alt: `${source.t}, developer render ${i + 1}`, tenant: tenant.id },
      file: { data, mimetype: 'image/webp', name: `adre-${source.id}-${photo.file}`, size: data.length },
      context: ctx,
    })
    ids.push(doc.id)
  }
  await payload.update({ collection: 'projects', id: project.id, context: ctx, data: { cover: ids[0], gallery: ids.slice(1) } })
  for (const id of current) await payload.delete({ collection: 'media', id, context: ctx })
  payload.logger.info(`${slug}: ${ids.length} photos re-uploaded, ${current.length} old media removed`)
}

if (!isLocalDatabase()) {
  const res = await fetch(`${process.env.LANDING_URL}/api/revalidate`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.REVALIDATE_SECRET}`, 'content-type': 'application/json' },
    body: JSON.stringify({ tags: [`t:${tenant.id}`] }),
  }).catch((e: unknown) => e as Error)
  payload.logger.info(`landing revalidate: ${res instanceof Error ? res.message : res.status}`)
}
process.exit(0)
