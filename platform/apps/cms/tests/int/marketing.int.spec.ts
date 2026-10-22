/**
 * Runs against the seeded local database (`pnpm db:up && pnpm seed`).
 * A marketing user edits their own tenant's buy/rent listings and nothing else.
 */
import { getPayload, isEntityHidden, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { Listing, User } from '@/payload-types'

const ctx = { disableRevalidate: true }
const EMAIL = `marketing-test-${Date.now()}@platform.local`
// 1×1 transparent PNG.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')

let payload: Payload
let marketing: User
let lamaisonId: number
let demoId: number
let ownListing: Listing
let otherListing: Listing
const mediaIds: (number | string)[] = []

const created: { collection: 'areas' | 'media'; id: number | string }[] = []

/** An area or media item of `tenant`, made for the test when the seed has none (demo-agency has no areas). */
const firstId = async (collection: 'areas' | 'media', tenant: number) => {
  const existing = (await payload.find({ collection, where: { tenant: { equals: tenant } }, limit: 1, depth: 0 })).docs[0]
  if (existing) return existing.id
  const doc =
    collection === 'areas'
      ? await payload.create({
          collection,
          data: { tenant, name: 'Marketing test area', slug: `marketing-area-${Date.now()}`, summary: 'Test area' },
          context: ctx,
        })
      : await payload.create({
          collection,
          data: { tenant, alt: 'Marketing test image' },
          file: { data: PNG, mimetype: 'image/png', name: `marketing-fixture-${Date.now()}.png`, size: PNG.length },
        })
  created.push({ collection, id: doc.id })
  return doc.id
}

const listingFor = async (tenant: number) =>
  payload.create({
    collection: 'listings',
    data: {
      tenant,
      title: 'Marketing test listing',
      slug: `marketing-test-${tenant}-${Date.now()}`,
      action: 'rent',
      type: 'apartment',
      price: 100000,
      area: await firstId('areas', tenant),
      cover: await firstId('media', tenant),
    },
    draft: true,
    context: ctx,
  })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  const tenants = await payload.find({ collection: 'tenants', depth: 0 })
  lamaisonId = tenants.docs.find((t) => t.slug === 'lamaison')!.id
  demoId = tenants.docs.find((t) => t.slug === 'demo-agency')!.id
  const created = await payload.create({
    collection: 'users',
    data: { email: EMAIL, password: 'marketing-test', roles: ['user'], tenants: [{ tenant: lamaisonId, roles: ['marketing'] }] },
  })
  marketing = { ...created, collection: 'users' } as User
  ownListing = await listingFor(lamaisonId)
  otherListing = await listingFor(demoId)
})

afterAll(async () => {
  for (const id of [ownListing?.id, otherListing?.id].filter(Boolean)) {
    await payload.delete({ collection: 'listings', id: id!, context: ctx })
  }
  for (const id of mediaIds) await payload.delete({ collection: 'media', id })
  for (const { collection, id } of created) await payload.delete({ collection, id, context: ctx })
  await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } } })
})

describe('marketing role', () => {
  it('can permanently delete a listing in its own tenant', async () => {
    const listing = await listingFor(lamaisonId)
    await payload.delete({
      collection: 'listings',
      id: listing.id,
      user: marketing,
      overrideAccess: false,
      context: ctx,
    })

    await expect(payload.findByID({ collection: 'listings', id: listing.id, overrideAccess: true })).rejects.toThrow()
  })

  it('edits a listing of its own tenant', async () => {
    const updated = await payload.update({
      collection: 'listings',
      id: ownListing.id,
      data: { price: 125000 },
      user: marketing,
      overrideAccess: false,
      context: ctx,
    })
    expect(updated.price).toBe(125000)
  })

  it('creates a listing for its own tenant', async () => {
    const doc = await payload.create({
      collection: 'listings',
      data: {
        tenant: lamaisonId,
        title: 'Created by marketing',
        slug: `marketing-created-${Date.now()}`,
        action: 'buy',
        type: 'villa',
        price: 5000000,
        area: await firstId('areas', lamaisonId),
        cover: await firstId('media', lamaisonId),
      },
      draft: true,
      depth: 0,
      user: marketing,
      overrideAccess: false,
      context: ctx,
    })
    expect(doc.tenant).toBe(lamaisonId)
    await payload.delete({ collection: 'listings', id: doc.id, context: ctx })
  })

  it('cannot delete a listing from another tenant', async () => {
    await expect(payload.delete({ collection: 'listings', id: otherListing.id, user: marketing, overrideAccess: false, context: ctx })).rejects.toThrow()
  })

  it('refuses edits to another tenant’s listing', async () => {
    await expect(
      payload.update({ collection: 'listings', id: otherListing.id, data: { price: 1 }, user: marketing, overrideAccess: false, context: ctx }),
    ).rejects.toThrow()
  })

  it('is denied updating a page, even in its own tenant', async () => {
    const home = (
      await payload.find({
        collection: 'pages',
        where: { and: [{ slug: { equals: 'home' } }, { tenant: { equals: lamaisonId } }] },
        depth: 0,
      })
    ).docs[0]!
    await expect(
      payload.update({ collection: 'pages', id: home.id, data: { title: 'Marketing was here' }, user: marketing, overrideAccess: false, context: ctx }),
    ).rejects.toThrow()
  })

  it('cannot edit projects, areas, brand or leads', async () => {
    const project = (await payload.find({ collection: 'projects', where: { tenant: { equals: lamaisonId } }, limit: 1, depth: 0 })).docs[0]!
    await expect(
      payload.update({ collection: 'projects', id: project.id, data: { title: 'x' }, user: marketing, overrideAccess: false, context: ctx }),
    ).rejects.toThrow()
    const area = await firstId('areas', lamaisonId)
    await expect(
      payload.update({ collection: 'areas', id: area, data: { name: 'x' }, user: marketing, overrideAccess: false, context: ctx }),
    ).rejects.toThrow()
    const brand = (await payload.find({ collection: 'brand', where: { tenant: { equals: lamaisonId } }, depth: 0 })).docs[0]!
    await expect(
      payload.update({ collection: 'brand', id: brand.id, data: { tagline: 'x' }, user: marketing, overrideAccess: false, context: ctx }),
    ).rejects.toThrow()
    const leads = await payload.find({ collection: 'leads', user: marketing, overrideAccess: false, depth: 0 })
    expect(leads.docs).toHaveLength(0)
  })

  it('uploads listing images but cannot change existing media', async () => {
    const media = await payload.create({
      collection: 'media',
      data: { tenant: lamaisonId, alt: 'Marketing upload' },
      file: { data: PNG, mimetype: 'image/png', name: `marketing-${Date.now()}.png`, size: PNG.length },
      user: marketing,
      overrideAccess: false,
      depth: 0,
    })
    mediaIds.push(media.id)
    expect(media.tenant).toBe(lamaisonId)

    await expect(
      payload.update({ collection: 'media', id: media.id, data: { alt: 'Renamed' }, user: marketing, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('cannot promote itself to tenant admin', async () => {
    await payload
      .update({
        collection: 'users',
        id: marketing.id,
        data: { tenants: [{ tenant: lamaisonId, roles: ['tenant-admin'] }] },
        user: marketing,
        overrideAccess: false,
      })
      .catch(() => null)
    const fresh = await payload.findByID({ collection: 'users', id: marketing.id, depth: 0 })
    expect(fresh.tenants?.flatMap((r) => r.roles)).toEqual(['marketing'])
  })

  it('sees only listings and what they link to in the admin', () => {
    const visible = payload.config.collections
      .filter((c) => !isEntityHidden({ hidden: c.admin.hidden, user: marketing as never }))
      .map((c) => c.slug)
    expect(visible).toEqual(expect.arrayContaining(['listings', 'projects', 'areas', 'agents', 'media']))
    for (const slug of ['pages', 'posts', 'developers', 'brand', 'themes', 'navigation', 'users', 'tenants', 'leads', 'chats', 'redirects']) {
      expect(visible).not.toContain(slug)
    }

    const editor = { roles: ['user'], tenants: [{ tenant: lamaisonId, roles: ['editor'] }] }
    const pages = payload.config.collections.find((c) => c.slug === 'pages')!
    expect(isEntityHidden({ hidden: pages.admin.hidden, user: editor as never })).toBe(false)
  })
})
