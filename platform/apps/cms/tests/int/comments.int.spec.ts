/**
 * Runs against the seeded local database (`pnpm db:up && pnpm seed`).
 * Guards comment moderation: visitors can file comments, never publish them,
 * and nobody outside the CMS ever sees a commenter's email.
 */
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload
let service: User
let editor: User
let tenant: number
let post: number
const created: number[] = []
const ctx = { disableRevalidate: true }

const userByEmail = async (email: string) =>
  ({ ...(await payload.find({ collection: 'users', where: { email: { equals: email } }, depth: 0 })).docs[0]!, collection: 'users' }) as User

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  service = await userByEmail('service@platform.local')
  editor = await userByEmail('editor@platform.local')
  tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, depth: 0 })).docs[0]!.id
  post = (await payload.find({ collection: 'posts', where: { tenant: { equals: tenant } }, depth: 0, limit: 1 })).docs[0]!.id
}, 60_000)

afterAll(async () => {
  for (const id of created) await payload.delete({ collection: 'comments', id, context: ctx })
})

describe('comment moderation', () => {
  it('files a visitor comment as pending, whatever status it claims', async () => {
    const c = await payload.create({
      collection: 'comments',
      data: { tenant, post, body: 'Forged', authorName: 'Visitor', email: 'v@example.com', status: 'approved', fromTeam: true },
      user: service,
      overrideAccess: false,
      context: ctx,
    })
    created.push(c.id)
    expect(c.status).toBe('pending')
    expect(c.fromTeam).toBe(false)
  })

  it('lets an editor publish a team reply', async () => {
    const c = await payload.create({
      collection: 'comments',
      data: { tenant, post, body: 'From us', authorName: 'La Maison', status: 'approved', fromTeam: true },
      user: editor,
      overrideAccess: false,
      context: ctx,
    })
    created.push(c.id)
    expect(c.status).toBe('approved')
    expect(c.fromTeam).toBe(true)
  })

  it('shows the public approved comments only, without emails', async () => {
    const approved = await payload.create({
      collection: 'comments',
      data: { tenant, post, body: 'Hello', authorName: 'Reader', email: 'r@example.com', status: 'approved' },
      context: ctx,
    })
    created.push(approved.id)
    const pub = await payload.find({ collection: 'comments', where: { post: { equals: post } }, overrideAccess: false, depth: 0 })
    expect(pub.docs.length).toBeGreaterThan(0)
    expect(pub.docs.every((c) => c.status === 'approved')).toBe(true)
    expect(pub.docs.every((c) => c.email === undefined)).toBe(true)
  })
})
