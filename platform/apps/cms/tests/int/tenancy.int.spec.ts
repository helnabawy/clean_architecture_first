/**
 * Runs against the seeded local database (`pnpm db:up && pnpm seed`).
 * Guards the platform's core promise: one tenant can never see or change another's site.
 */
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload
let lamaisonAdmin: User
let demoEditor: User
let lamaisonId: number
let demoId: number

const userByEmail = async (email: string) =>
  (await payload.find({ collection: 'users', where: { email: { equals: email } }, depth: 0 })).docs[0]! as User

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  lamaisonAdmin = { ...(await userByEmail('editor@platform.local')), collection: 'users' } as User
  demoEditor = { ...(await userByEmail('demo@platform.local')), collection: 'users' } as User
  const tenants = await payload.find({ collection: 'tenants', depth: 0 })
  lamaisonId = tenants.docs.find((t) => t.slug === 'lamaison')!.id
  demoId = tenants.docs.find((t) => t.slug === 'demo-agency')!.id
})

describe('tenant isolation', () => {
  it('lists only the signed-in user’s tenant content', async () => {
    const pages = await payload.find({ collection: 'pages', user: demoEditor, overrideAccess: false, depth: 0 })
    expect(pages.docs.length).toBeGreaterThan(0)
    expect(pages.docs.every((p) => p.tenant === demoId)).toBe(true)
  })

  it('refuses edits to another tenant’s page', async () => {
    const home = (
      await payload.find({
        collection: 'pages',
        where: { and: [{ slug: { equals: 'home' } }, { tenant: { equals: lamaisonId } }] },
        depth: 0,
      })
    ).docs[0]!
    await expect(
      payload.update({ collection: 'pages', id: home.id, data: { title: 'Hijacked' }, user: demoEditor, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('lets a tenant admin edit brand, but not a plain editor', async () => {
    const brandOf = async (tenant: number) =>
      (await payload.find({ collection: 'brand', where: { tenant: { equals: tenant } }, depth: 0 })).docs[0]!

    const lm = await brandOf(lamaisonId)
    const updated = await payload.update({
      collection: 'brand',
      id: lm.id,
      data: { tagline: 'Your gateway to prestige' },
      user: lamaisonAdmin,
      overrideAccess: false,
      context: { disableRevalidate: true },
    })
    expect(updated.tagline).toBe('Your gateway to prestige')

    const demo = await brandOf(demoId)
    await expect(
      payload.update({ collection: 'brand', id: demo.id, data: { tagline: 'x' }, user: demoEditor, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('hides other tenants\u2019 users', async () => {
    const users = await payload.find({ collection: 'users', user: demoEditor, overrideAccess: false, depth: 0 })
    expect(users.docs.map((u) => u.email)).not.toContain('editor@platform.local')
    expect(users.docs.map((u) => u.email)).not.toContain('admin@platform.local')
  })

  it('stops a tenant admin from editing users of another tenant', async () => {
    await expect(
      payload.update({ collection: 'users', id: demoEditor.id, data: { name: 'Taken over' }, user: lamaisonAdmin, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('stops a tenant admin from granting themselves another tenant or super-admin', async () => {
    const self = await payload.update({
      collection: 'users',
      id: lamaisonAdmin.id,
      data: { roles: ['super-admin'], tenants: [{ tenant: lamaisonId, roles: ['tenant-admin'] }, { tenant: demoId, roles: ['tenant-admin'] }] },
      user: lamaisonAdmin,
      overrideAccess: false,
    }).catch(() => null)
    const fresh = await payload.findByID({ collection: 'users', id: lamaisonAdmin.id, depth: 0 })
    expect(fresh.roles).not.toContain('super-admin')
    const ids = (fresh.tenants ?? []).map((r) => (typeof r.tenant === 'object' ? r.tenant.id : r.tenant))
    expect(ids).not.toContain(demoId)
    void self
  })

  it('shows anonymous visitors published documents only', async () => {
    const res = await payload.find({ collection: 'projects', overrideAccess: false, depth: 0, draft: false })
    expect(res.docs.every((d) => d._status === 'published')).toBe(true)
  })
})

describe('content rules', () => {
  it('allows a project payment plan to be cleared', async () => {
    const mayan = (await payload.find({ collection: 'projects', where: { slug: { equals: 'mayan' } }, depth: 0 })).docs[0]!
    const updated = await payload.update({
      collection: 'projects',
      id: mayan.id,
      data: { paymentPlan: [] },
      context: { disableRevalidate: true },
    })
    expect(updated.paymentPlan ?? []).toEqual([])
  })

  it('rejects a payment plan that does not total 100%', async () => {
    const mayan = (await payload.find({ collection: 'projects', where: { slug: { equals: 'mayan' } }, depth: 0 })).docs[0]!
    await expect(
      payload.update({
        collection: 'projects',
        id: mayan.id,
        data: { paymentPlan: [{ label: 'Booking', percent: 10 }, { label: 'Handover', percent: 80 }] },
        context: { disableRevalidate: true },
      }),
    ).rejects.toThrow(/Payment Plan/)
  })

  it('compiles theme CSS on save and applies presets', async () => {
    const theme = (await payload.find({ collection: 'themes', where: { tenant: { equals: lamaisonId } }, depth: 0 })).docs[0]!
    expect(theme.compiled?.css).toContain('--color-primary:')
    // Whatever preset the tenant ships with; the point below is that a draft cannot change it.
    const pairingBefore = theme.fontPairing

    const draft = await payload.update({
      collection: 'themes',
      id: theme.id,
      data: { preset: 'desertStone' },
      draft: true,
      context: { disableRevalidate: true },
    })
    expect(draft.fontPairing).toBe('classic')
    expect(draft.compiled?.fontHref).toContain('Cormorant+Garamond')

    // The draft must not leak into the published theme.
    const published = await payload.findByID({ collection: 'themes', id: theme.id, draft: false, depth: 0 })
    expect(published.fontPairing).toBe(pairingBefore)
  })

  it('publishes a scheduled draft when the jobs queue runs', async () => {
    const admin = await userByEmail('admin@platform.local')
    const draft = await payload.create({
      collection: 'pages',
      data: { tenant: lamaisonId, title: 'Launch offer', slug: `launch-${Date.now()}`, _status: 'draft' },
      draft: true,
      context: { disableRevalidate: true },
    })
    await payload.jobs.queue({
      task: 'schedulePublish',
      input: { type: 'publish', doc: { relationTo: 'pages', value: draft.id }, user: { relationTo: 'users', value: admin.id } },
      waitUntil: new Date(Date.now() - 1000),
    })
    await payload.jobs.run({ allQueues: true })

    const live = await payload.findByID({ collection: 'pages', id: draft.id, draft: false, depth: 0 })
    expect(live._status).toBe('published')
    await payload.delete({ collection: 'pages', id: draft.id, context: { disableRevalidate: true } })
  })
})
