import type { Access, Where } from 'payload'

import type { User } from '@/payload-types'

/**
 * `service` is the landing app's machine user: it may read drafts (for preview)
 * across tenants, create leads and keep AI chat transcripts, nothing else.
 */
export const PLATFORM_ROLES = ['super-admin', 'service', 'user'] as const
export const TENANT_ROLES = ['tenant-admin', 'editor', 'agent'] as const
export type TenantRole = (typeof TENANT_ROLES)[number]

export const isSuperAdmin = (user: Partial<User> | null | undefined): boolean =>
  Boolean(user?.roles?.includes('super-admin'))

export const isService = (user: Partial<User> | null | undefined): boolean => Boolean(user?.roles?.includes('service'))

/** Tenant IDs where the user holds at least one of `roles`. */
export function tenantsWithRole(user: User | null | undefined, roles: readonly TenantRole[]): (number | string)[] {
  if (!user?.tenants) return []
  return user.tenants
    .filter((row) => row.roles?.some((r) => roles.includes(r)))
    .map((row) => (typeof row.tenant === 'object' ? row.tenant.id : row.tenant))
}

const tenantWhere = (ids: (number | string)[]): Where => ({ tenant: { in: ids } })

export const superAdminOnly: Access = ({ req }) => isSuperAdmin(req.user as User)

/** Anyone signed in to the portal; the multi-tenant plugin narrows to their tenants. */
export const authenticated: Access = ({ req }) => Boolean(req.user)

/** Editors and tenant admins manage content; agents get read-only. */
export const canEditContent: Access = ({ req }) => {
  const user = req.user as User | null
  if (isSuperAdmin(user)) return true
  const ids = tenantsWithRole(user, ['tenant-admin', 'editor'])
  return ids.length ? tenantWhere(ids) : false
}

/** Brand, theme, navigation, users: tenant admins only. */
export const canAdminTenant: Access = ({ req }) => {
  const user = req.user as User | null
  if (isSuperAdmin(user)) return true
  const ids = tenantsWithRole(user, ['tenant-admin'])
  return ids.length ? tenantWhere(ids) : false
}

/**
 * Public site reads published documents only; signed-in users (and the
 * landing app's API key in preview mode) may also read drafts.
 */
export const publishedOrSignedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true

