/**
 * One-off migration: copies every file in a Vercel Blob store to an S3-compatible bucket (Cloudflare R2),
 * keeping each pathname as the object key, so the media rows restored from Neon resolve unchanged.
 * Safe to re-run: objects already in the bucket with the same size are skipped.
 *
 *   BLOB_READ_WRITE_TOKEN=... S3_BUCKET=... S3_ENDPOINT=... S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... \
 *   pnpm --filter cms exec tsx scripts/copy-blob-to-s3.ts [--dry-run]
 */
import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { list } from '@vercel/blob'

const dryRun = process.argv.includes('--dry-run')
const required = ['BLOB_READ_WRITE_TOKEN', 'S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const
const missing = required.filter((k) => !process.env[k])
if (missing.length) throw new Error(`Missing env: ${missing.join(', ')}`)

const bucket = process.env.S3_BUCKET!
const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'auto',
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
})

async function existingSize(key: string) {
  try {
    return (await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))).ContentLength
  } catch {
    return undefined
  }
}

let cursor: string | undefined
let copied = 0
let skipped = 0
let bytes = 0
do {
  const page = await list({ cursor, limit: 1000, token: process.env.BLOB_READ_WRITE_TOKEN })
  for (const blob of page.blobs) {
    if ((await existingSize(blob.pathname)) === blob.size) {
      skipped++
      continue
    }
    if (dryRun) {
      console.log(`would copy ${blob.pathname} (${blob.size} B)`)
    } else {
      const res = await fetch(blob.url)
      if (!res.ok) throw new Error(`GET ${blob.pathname}: ${res.status}`)
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: blob.pathname,
          Body: Buffer.from(await res.arrayBuffer()),
          ContentType: res.headers.get('content-type') ?? undefined,
        }),
      )
    }
    copied++
    bytes += blob.size
  }
  cursor = page.hasMore ? page.cursor : undefined
} while (cursor)

console.log(`${dryRun ? 'Would copy' : 'Copied'} ${copied} files (${(bytes / 1e6).toFixed(1)} MB), skipped ${skipped} already present.`)
