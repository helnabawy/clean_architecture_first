import type { Access, FieldAccess, Where } from 'payload'

import type { User } from '@/payload-types'

/**
 * `service` is the landing app's machine user: it may read drafts (for preview)
 * across tenants, create leads and keep AI chat transcripts, nothing else.
 */
export const PLATFORM_ROLES = ['super-admin', 'service', 'user'] as const
/**
 * `marketing` edits buy/rent listings (and uploads their images) and nothing else.
 * `hr` runs hiring and edits blog posts alongside job openings and CV applications.
 */
export const TENANT_ROLES = ['tenant-admin', 'editor', 'agent', 'marketing', 'hr'] as const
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

/** Listings, and the media they attach: editors, tenant admins and marketing. */
export const canEditListings: Access = ({ req }) => {
  const user = req.user as User | null
  if (isSuperAdmin(user)) return true
  const ids = tenantsWithRole(user, ['tenant-admin', 'editor', 'marketing'])
  return ids.length ? tenantWhere(ids) : false
}

/**
 * Narrow roles work in a few collections only. The admin hides everything else from a user who holds
 * nothing but narrow roles; a user with several narrow roles sees the union of their collections.
 */
const NARROW: Partial<Record<TenantRole, readonly string[]>> = {
  // Listings and what they link to (their images, the project, area and agent a listing names).
  marketing: ['listings', 'media', 'projects', 'areas', 'agents'],
  hr: ['jobs', 'applications', 'posts'],
}

/** The collections a user may see in the admin, or null when they hold a role that is not narrow. */
function narrowScope(user: Partial<User> | null | undefined): Set<string> | null {
  if (!user || isSuperAdmin(user) || isService(user)) return null
  const roles = (user.tenants ?? []).flatMap((row) => row.roles ?? [])
  if (!roles.length || !roles.every((r) => r in NARROW)) return null
  return new Set(roles.flatMap((r) => NARROW[r as TenantRole] ?? []))
}

/** `admin.hidden` for a collection: hidden from users whose roles are all narrow and do not include it. */
export const hiddenUnlessIn =
  (slug: string) =>
  ({ user }: { user: unknown }): boolean => {
    const scope = narrowScope(user as User)
    return scope !== null && !scope.has(slug)
  }

/** Blog posts, job openings and applications: editors and tenant admins, plus HR in their own tenant. */
export const canManagePostsAndHiring: Access = ({ req }) => {
  const user = req.user as User | null
  if (isSuperAdmin(user)) return true
  const ids = tenantsWithRole(user, ['tenant-admin', 'editor', 'hr'])
  return ids.length ? tenantWhere(ids) : false
}

/** Brand, theme, navigation, users: tenant admins only. */
export const canAdminTenant: Access = ({ req }) => {
  const user = req.user as User | null
  if (isSuperAdmin(user)) return true
  const ids = tenantsWithRole(user, ['tenant-admin'])
  return ids.length ? tenantWhere(ids) : false
}

/** Per-tenant roles on a user: set by tenant admins, never by the user they describe. */
export const canAssignTenantRoles: FieldAccess = ({ req }) => {
  const user = req.user as User | null
  return isSuperAdmin(user) || tenantsWithRole(user, ['tenant-admin']).length > 0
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
