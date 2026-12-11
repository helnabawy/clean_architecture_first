import path from 'path'
import type { Access, CollectionConfig, Where } from 'payload'

import {
  anyone,
  authenticated,
  canAdminTenant,
  canEditContent,
  canManagePostsAndHiring,
  hiddenUnlessIn,
  isService,
  isSuperAdmin,
  tenantsWithRole,
} from '@/access/roles'
import { slugIndex, tenantSlug } from '@/fields'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { User } from '@/payload-types'

export const Categories: CollectionConfig = {
  slug: 'categories',
  indexes: slugIndex,
  admin: { group: 'Content', useAsTitle: 'title', hidden: hiddenUnlessIn('categories') },
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  fields: [{ name: 'title', type: 'text', required: true, localized: true }, tenantSlug()],
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: { group: 'People', useAsTitle: 'author', defaultColumns: ['author', 'rating', 'source', 'approved'], hidden: hiddenUnlessIn('testimonials') },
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
  labels: { singular: 'Contact request', plural: 'Contact requests' },
  admin: {
    group: 'Sales',
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'email', 'campaign', 'status', 'assignee', 'createdAt'],
    description: 'Requests from the site’s contact forms, call-back popup and AI chat. Agents see only the ones assigned to them.',
    listSearchableFields: ['name', 'email', 'phone'],
    hidden: hiddenUnlessIn('leads'),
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
          options: ['consultation', 'callback', 'viewing', 'brochure', 'listing-enquiry', 'ai-chat'],
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'new',
          options: ['new', 'contacted', 'qualified', 'viewing', 'negotiation', 'won', 'lost'],
          admin: { components: { Cell: '/components/admin/LeadStatusCell#LeadStatusCell' } },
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
        {
          name: 'chat',
          type: 'relationship',
          relationTo: 'chats',
          admin: { readOnly: true, description: 'The AI chat this lead came from' },
        },
      ],
    },
    {
      name: 'campaign',
      type: 'relationship',
      relationTo: 'pages',
      index: true,
      filterOptions: { template: { equals: 'campaign' } },
      admin: { readOnly: true, description: 'The campaign page the form was sent from, such as Marsa View. Filter by it to see one campaign’s requests.' },
    },
    {
      name: 'context',
      type: 'group',
      admin: { description: 'Captured automatically' },
      fields: [
        { name: 'pageUrl', type: 'text', admin: { readOnly: true } },
        { name: 'locale', type: 'text', admin: { readOnly: true } },
        { name: 'utm', type: 'json', admin: { readOnly: true } },
        {
          name: 'reason',
          type: 'select',
          options: [
            { label: 'To invest', value: 'invest' },
            { label: 'To live in', value: 'live' },
          ],
          admin: { readOnly: true, description: 'Why the visitor is buying, when the form asked' },
        },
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

/**
 * A chat is visible to whoever can see its lead; unconverted chats only to managers.
 * The landing app's service user keeps the transcript, so it reads and appends too.
 */
const ownChats: Access = ({ req }): boolean | Where => {
  const user = req.user as User | null
  if (!user) return false
  if (isSuperAdmin(user) || isService(user)) return true
  const managed = tenantsWithRole(user, ['tenant-admin', 'editor'])
  if (managed.length) return { or: [{ tenant: { in: managed } }, { 'lead.assignee': { equals: user.id } }] }
  return { 'lead.assignee': { equals: user.id } }
}

/**
 * Conversations from the optional AI chat on the site. Like leads, the landing
 * app's server route writes them; a chat that collects contact details links to
 * the lead it filed.
 */
export const Chats: CollectionConfig = {
  slug: 'chats',
  admin: {
    group: 'Sales',
    defaultColumns: ['status', 'lead', 'createdAt', 'updatedAt'],
    hidden: hiddenUnlessIn('chats'),
  },
  access: {
    create: authenticated,
    read: ownChats,
    update: ownChats,
    delete: canAdminTenant,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          defaultValue: 'open',
          options: ['open', 'converted', 'closed'],
        },
        { name: 'lead', type: 'relationship', relationTo: 'leads' },
      ],
    },
    {
      name: 'messages',
      type: 'array',
      admin: { readOnly: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'role', type: 'select', required: true, options: ['user', 'assistant'] },
            { name: 'at', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
          ],
        },
        { name: 'content', type: 'textarea', required: true },
      ],
    },
    {
      name: 'context',
      type: 'group',
      admin: { description: 'Captured automatically' },
      fields: [
        { name: 'pageUrl', type: 'text', admin: { readOnly: true } },
        { name: 'locale', type: 'text', admin: { readOnly: true } },
        { name: 'project', type: 'relationship', relationTo: 'projects', admin: { readOnly: true } },
        { name: 'listing', type: 'relationship', relationTo: 'listings', admin: { readOnly: true } },
      ],
    },
  ],
  timestamps: true,
}

/** Editors moderate; the landing app's service user may only file new comments. */
const canModerate = (user: User | null) =>
  isSuperAdmin(user) || tenantsWithRole(user, ['tenant-admin', 'editor']).length > 0

/**
 * Visitor comments on blog posts. The landing app's server route files them
 * as `pending`; nothing appears on the site until an editor approves it.
 * Editors answer from here too, as a reply marked "From the team".
 */
export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    group: 'Content',
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'post', 'status', 'createdAt'],
    listSearchableFields: ['authorName', 'email', 'body'],
    description: 'Comments left on blog posts. Approve one to publish it under its post.',
    hidden: hiddenUnlessIn('comments'),
  },
  access: {
    read: ({ req }) => (req.user ? true : { status: { equals: 'approved' } }),
    create: authenticated,
    update: canEditContent,
    delete: canEditContent,
  },
  hooks: {
    beforeChange: [
      // Whatever a form sends, a visitor's comment starts unpublished and never wears the team badge.
      ({ data, operation, req }) => {
        if (operation === 'create' && !canModerate(req.user as User | null)) {
          data.status = 'pending'
          data.fromTeam = false
        }
        return data
      },
    ],
    afterChange: [revalidateAfterChange('comments')],
    afterDelete: [revalidateAfterDelete('comments')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'post', type: 'relationship', relationTo: 'posts', required: true, index: true },
        {
          name: 'parent',
          label: 'In reply to',
          type: 'relationship',
          relationTo: 'comments',
          admin: { description: 'Leave empty for a comment on the post itself.' },
          filterOptions: ({ siblingData }) => {
            const post = (siblingData as { post?: unknown })?.post
            const id = typeof post === 'object' && post ? (post as { id: unknown }).id : post
            return id ? { post: { equals: id } } : true
          },
        },
      ],
    },
    { name: 'body', label: 'Comment', type: 'textarea', required: true, maxLength: 3000 },
    {
      type: 'row',
      fields: [
        { name: 'authorName', label: 'Name', type: 'text', required: true, maxLength: 120 },
        {
          name: 'email',
          type: 'email',
          // Collected for moderation only; the public API never returns it.
          access: { read: ({ req }) => Boolean(req.user) },
          admin: { description: 'Never shown on the site.' },
        },
        { name: 'website', type: 'text', maxLength: 300 },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Awaiting approval', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Spam', value: 'spam' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'fromTeam',
      label: 'From the team',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Marks a reply written by the agency.' },
    },
    { name: 'locale', type: 'text', admin: { position: 'sidebar', readOnly: true } },
  ],
  timestamps: true,
}

/**
 * Job applications. Like leads they are written by the landing app's server
 * route with its API key, never by browsers. The CV is this collection's own
 * upload, kept out of the public Media library and behind `managersOnly`.
 */
export const Applications: CollectionConfig = {
  slug: 'applications',
  labels: { singular: 'Application', plural: 'Applications' },
  admin: {
    group: 'People',
    useAsTitle: 'name',
    defaultColumns: ['name', 'job', 'status', 'createdAt'],
    listSearchableFields: ['name', 'email', 'phone'],
    description: 'CVs sent from the Careers page. Visible to editors and admins only.',
    hidden: hiddenUnlessIn('applications'),
  },
  access: {
    create: authenticated,
    // CVs are personal data: hiring managers and editors only. Agents never read them.
    read: canManagePostsAndHiring,
    update: canManagePostsAndHiring,
    delete: canAdminTenant,
  },
  upload: {
    staticDir: path.resolve(process.cwd(), 'private', 'applications'),
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'job', type: 'relationship', relationTo: 'jobs', admin: { description: 'Empty for a general application' } },
        { name: 'linkedin', type: 'text', label: 'LinkedIn or portfolio' },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'new',
          options: ['new', 'reviewing', 'interview', 'offer', 'hired', 'rejected'],
        },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'context',
      type: 'group',
      admin: { description: 'Captured automatically' },
      fields: [
        { name: 'pageUrl', type: 'text', admin: { readOnly: true } },
        { name: 'locale', type: 'text', admin: { readOnly: true } },
      ],
    },
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
      admin: { readOnly: true, description: 'Applicant agreed to the privacy policy (PDPL)' },
    },
    { name: 'notes', type: 'textarea' },
  ],
  timestamps: true,
}
