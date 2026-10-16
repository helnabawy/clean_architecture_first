import type { Access, CollectionConfig, Where } from 'payload'

import { anyone, authenticated, canAdminTenant, canEditContent, isSuperAdmin, tenantsWithRole } from '@/access/roles'
import { slugIndex, tenantSlug } from '@/fields'
import type { User } from '@/payload-types'

export const Categories: CollectionConfig = {
  slug: 'categories',
  indexes: slugIndex,
  admin: { group: 'Content', useAsTitle: 'title' },
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  fields: [{ name: 'title', type: 'text', required: true, localized: true }, tenantSlug()],
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: { group: 'People', useAsTitle: 'author', defaultColumns: ['author', 'rating', 'source', 'approved'] },
  access: {
    read: ({ req }) => (req.user ? true : { approved: { equals: true } }),
    create: canEditContent,
    update: canEditContent,
    delete: canEditContent,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'author', type: 'text', required: true },
        { name: 'rating', type: 'number', min: 1, max: 5, required: true },
        { name: 'source', type: 'select', defaultValue: 'google', options: ['google', 'manual', 'propertyfinder', 'bayut'] },
        { name: 'date', type: 'date' },
      ],
    },
    { name: 'body', type: 'textarea', required: true, localized: true },
    { name: 'sourceUrl', type: 'text' },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: "The reviewer's picture. Left empty, the site draws their initial instead." },
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Only approved reviews appear on the site' },
    },
  ],
}

/** Managers see all leads of their tenants; agents only the ones assigned to them. */
const ownLeads: Access = ({ req }): boolean | Where => {
  const user = req.user as User | null
  if (!user) return false
  if (isSuperAdmin(user)) return true
  const managed = tenantsWithRole(user, ['tenant-admin', 'editor'])
  if (managed.length) return { or: [{ tenant: { in: managed } }, { assignee: { equals: user.id } }] }
  return { assignee: { equals: user.id } }
}

/**
 * Leads are written by the landing app's server route (with its API key),
 * never directly by browsers. Agents see only leads assigned to them.
 */
export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: {
    group: 'Sales',
    useAsTitle: 'name',
    defaultColumns: ['name', 'intent', 'project', 'status', 'assignee', 'createdAt'],
    listSearchableFields: ['name', 'email', 'phone'],
  },
  access: {
    create: authenticated,
    read: ownLeads,
    // Same scope as read: agents may update only the leads assigned to them.
    update: ownLeads,
    delete: canAdminTenant,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'intent',
          type: 'select',
          defaultValue: 'consultation',
          options: ['consultation', 'callback', 'viewing', 'brochure', 'listing-enquiry'],
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'new',
          options: ['new', 'contacted', 'qualified', 'viewing', 'negotiation', 'won', 'lost'],
        },
        {
          name: 'assignee',
          type: 'relationship',
          relationTo: 'users',
          access: {
            update: ({ req }) =>
              isSuperAdmin(req.user as User) || tenantsWithRole(req.user as User, ['tenant-admin', 'editor']).length > 0,
          },
        },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'project', type: 'relationship', relationTo: 'projects' },
        { name: 'listing', type: 'relationship', relationTo: 'listings' },
      ],
    },
    {
      name: 'context',
      type: 'group',
      admin: { description: 'Captured automatically' },
      fields: [
        { name: 'pageUrl', type: 'text', admin: { readOnly: true } },
        { name: 'locale', type: 'text', admin: { readOnly: true } },
        { name: 'utm', type: 'json', admin: { readOnly: true } },
      ],
    },
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
      admin: { readOnly: true, description: 'Visitor agreed to be contacted (PDPL)' },
    },
    { name: 'notes', type: 'textarea' },
  ],
  timestamps: true,
}
