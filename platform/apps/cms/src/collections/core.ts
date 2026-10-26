import type { CollectionConfig } from 'payload'

import {
  anyone,
  authenticated,
  canEditContent,
  canEditListings,
  hiddenUnlessIn,
  isSuperAdmin,
  PLATFORM_ROLES,
  superAdminOnly,
  tenantsWithRole,
} from '@/access/roles'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { User } from '@/payload-types'

export const AI_CRAWLERS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider']

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: { group: 'Platform', useAsTitle: 'name', defaultColumns: ['name', 'slug', 'status'], hidden: hiddenUnlessIn('tenants') },
  access: {
    // Landing resolves Host → tenant without credentials.
    read: anyone,
    create: superAdminOnly,
    delete: superAdminOnly,
    update: ({ req }) => {
      const user = req.user as User | null
      if (isSuperAdmin(user)) return true
      const ids = tenantsWithRole(user, ['tenant-admin'])
      return ids.length ? { id: { in: ids } } : false
    },
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: ['active', 'suspended'],
      access: { update: ({ req }) => isSuperAdmin(req.user as User) },
    },
    {
      name: 'domains',
      type: 'array',
      admin: { description: 'Hostnames that serve this site, e.g. lamaison-re.com, www.lamaison-re.com' },
      fields: [{ name: 'domain', type: 'text', required: true, unique: true, index: true }],
    },
    {
      type: 'row',
      fields: [
        { name: 'defaultLocale', type: 'select', defaultValue: 'en', options: ['en', 'ar'] },
        { name: 'enabledLocales', type: 'select', hasMany: true, defaultValue: ['en', 'ar'], options: ['en', 'ar'] },
      ],
    },
    {
      name: 'crawlers',
      type: 'group',
      label: 'Search & AI crawlers',
      fields: [
        { name: 'indexable', type: 'checkbox', defaultValue: true, admin: { description: 'Off for staging domains' } },
        {
          name: 'blockedAiBots',
          type: 'select',
          hasMany: true,
          options: AI_CRAWLERS,
          admin: { description: 'AI crawlers to block. Leave empty to be cited by AI search engines.' },
        },
      ],
    },
  ],
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: { useAPIKey: true },
  admin: { group: 'Platform', useAsTitle: 'email', defaultColumns: ['name', 'email', 'roles'], hidden: hiddenUnlessIn('users') },
  access: {
    read: authenticated,
    create: ({ req }) => isSuperAdmin(req.user as User) || tenantsWithRole(req.user as User, ['tenant-admin']).length > 0,
    update: ({ req, id }) =>
      isSuperAdmin(req.user as User) || req.user?.id === id || tenantsWithRole(req.user as User, ['tenant-admin']).length > 0,
    delete: ({ req }) => isSuperAdmin(req.user as User) || tenantsWithRole(req.user as User, ['tenant-admin']).length > 0,
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      defaultValue: ['user'],
      options: [...PLATFORM_ROLES],
      saveToJWT: true,
      access: { update: ({ req }) => isSuperAdmin(req.user as User), create: ({ req }) => isSuperAdmin(req.user as User) },
    },
    // `tenants` (with per-tenant roles) is added by the multi-tenant plugin.
  ],
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', hidden: hiddenUnlessIn('media') },
  // Marketing uploads listing images; changing or removing existing media stays with editors.
  access: { read: anyone, create: canEditListings, update: canEditContent, delete: canEditContent },
  // Alt text, captions and replaced files show on whatever pages use the image.
  hooks: { afterChange: [revalidateAfterChange('media')], afterDelete: [revalidateAfterDelete('media')] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: 'Describe what is in the image. Read by screen readers, search engines and AI.',
        components: { Field: '/components/admin/AltTextField#AltTextField' },
      },
    },
    { name: 'caption', type: 'text', localized: true },
  ],
  upload: {
    focalPoint: true,
    mimeTypes: ['image/*', 'video/mp4', 'video/webm', 'application/pdf'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'card', width: 960 },
      { name: 'wide', width: 1920 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
}
