import { canEditContent, canEditListings, canManagePostsAndHiring, hiddenUnlessIn, publishedOrSignedIn } from '@/access/roles'
import { facts, faqs, geo, paint, sameAs, tenantSlug } from '@/fields'
import { PAGE_BLOCKS } from '@/blocks'
import { contentCollection } from './content'

export const Pages = contentCollection({
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    description: 'Home, About, Contact, Privacy and any other page, assembled from sections.',
    hidden: hiddenUnlessIn('pages'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    tenantSlug(),
    {
      name: 'template',
      type: 'select',
      defaultValue: 'standard',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Standard', value: 'standard' },
        { label: 'Legal / long text', value: 'legal' },
        { label: 'Contact', value: 'contact' },
        { label: 'Campaign (one project launch)', value: 'campaign' },
      ],
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      admin: {
        position: 'sidebar',
        condition: (d) => d?.template === 'campaign',
        description: 'The project this campaign sells. Its prices, units, plan and images fill the campaign sections.',
      },
      validate: (v: unknown, { data }: { data?: { template?: string } }) =>
        data?.template !== 'campaign' || Boolean(v) || 'Choose the project this campaign is for',
    },
    {
      name: 'leadAssignee',
      label: 'Assign requests to',
      type: 'relationship',
      relationTo: 'users',
      // Staff only: public page reads must not name the agent.
      access: { read: ({ req }) => Boolean(req.user) },
      admin: {
        position: 'sidebar',
        condition: (d) => d?.template === 'campaign',
        description: 'Contact requests sent from this campaign go straight to this agent. Leave empty to assign them by hand.',
      },
    },
    { name: 'layout', type: 'blocks', blocks: PAGE_BLOCKS, admin: { initCollapsed: true } },
  ],
})

export const Areas = contentCollection({
  slug: 'areas',
  useAsTitle: 'name',
  labels: { singular: 'Area', plural: 'Areas' },
  admin: { hidden: hiddenUnlessIn('areas') },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    tenantSlug('name'),
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'community',
      options: ['city', 'district', 'community', 'sub-community'].map((v) => ({ label: v, value: v })),
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      required: true,
      maxLength: 320,
      admin: { description: 'Answer-first: where it is, what it is known for, who it suits.' },
    },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    paint,
    { name: 'guide', type: 'richText', localized: true },
    geo,
    facts(),
    faqs(),
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
  ],
})

export const Developers = contentCollection({
  slug: 'developers',
  useAsTitle: 'name',
  labels: { singular: 'Developer', plural: 'Developers' },
  admin: {
    defaultColumns: ['name', 'headquarters', 'partner', '_status'],
    hidden: hiddenUnlessIn('developers'),
    description: 'Each published developer gets a page at /developers/<slug> and a card on /developers.',
  },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    tenantSlug('name'),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'logo', type: 'upload', relationTo: 'media' },
                {
                  name: 'cover',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Wide image for the developer page. Falls back to the cover of their latest project.' },
                },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              localized: true,
              maxLength: 320,
              admin: {
                description: 'Answer-first (≤ 320 chars): who they are, where they build, what they are known for. Used on the developers list and in meta descriptions.',
              },
            },
            { name: 'about', type: 'richText', localized: true },
          ],
        },
        {
          label: 'Company',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'founded', type: 'number', min: 1800, max: 2100 },
                { name: 'headquarters', type: 'text', localized: true },
                { name: 'website', type: 'text' },
              ],
            },
            {
              ...facts(),
              labels: { singular: 'Key fact', plural: 'Key facts' },
              admin: { description: 'Dated, sourced figures, e.g. "Projects delivered: 26", "Markets: UAE, Egypt, Morocco".' },
            },
            sameAs,
          ],
        },
        {
          label: 'Answers',
          description: 'FAQs render on the developer page and as FAQPage structured data.',
          fields: [faqs()],
        },
        {
          label: 'Projects',
          fields: [
            {
              name: 'projects',
              type: 'join',
              collection: 'projects',
              on: 'developer',
              defaultSort: '-updatedAt',
              admin: {
                description: 'Projects by this developer. Set the developer on a project to add it here.',
                defaultColumns: ['title', 'area', 'status', '_status'],
              },
            },
          ],
        },
      ],
    },
    { name: 'partner', type: 'checkbox', admin: { position: 'sidebar', description: 'Show in partner logos' } },
  ],
})

export const Listings = contentCollection({
  slug: 'listings',
  labels: { singular: 'Listing', plural: 'Listings (buy & rent)' },
  admin: { defaultColumns: ['title', 'action', 'price', 'availability', '_status'], hidden: hiddenUnlessIn('listings') },
  // Marketing may manage listings in their tenant, including permanently deleting them.
  access: { read: publishedOrSignedIn, create: canEditListings, update: canEditListings, delete: canEditListings },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    tenantSlug(),
    {
      type: 'row',
      fields: [
        { name: 'action', type: 'select', required: true, defaultValue: 'buy', options: ['buy', 'rent'] },
        {
          name: 'type',
          type: 'select',
          required: true,
          options: ['apartment', 'villa', 'townhouse', 'penthouse', 'office', 'retail', 'plot'],
        },
        {
          name: 'availability',
          type: 'select',
          defaultValue: 'available',
          options: ['available', 'reserved', 'sold', 'rented'],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'price', type: 'number', required: true },
        { name: 'rentPeriod', type: 'select', options: ['yearly', 'monthly'], admin: { condition: (d) => d?.action === 'rent' } },
        { name: 'bedrooms', type: 'number', min: 0 },
        { name: 'bathrooms', type: 'number', min: 0 },
        { name: 'size', type: 'number', admin: { description: 'sq ft' } },
      ],
    },
    { name: 'furnishing', type: 'select', options: ['furnished', 'semi-furnished', 'unfurnished'] },
    { name: 'permitNumber', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'project', type: 'relationship', relationTo: 'projects' },
        { name: 'area', type: 'relationship', relationTo: 'areas', required: true },
        { name: 'agent', type: 'relationship', relationTo: 'agents' },
      ],
    },
    { name: 'summary', type: 'textarea', localized: true, maxLength: 600 },
    { name: 'description', type: 'richText', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media', required: true },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    geo,
  ],
})

export const Posts = contentCollection({
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Blog posts' },
  admin: { defaultColumns: ['title', 'publishedAt', '_status'], hidden: hiddenUnlessIn('posts') },
  access: { read: publishedOrSignedIn, create: canManagePostsAndHiring, update: canManagePostsAndHiring, delete: canEditContent },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    tenantSlug(),
    { name: 'excerpt', type: 'textarea', localized: true, maxLength: 320 },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Upload the cover image, or leave empty and paste an image URL below.' },
    },
    {
      type: 'row',
      admin: { condition: (d) => !d?.cover },
      fields: [
        {
          name: 'coverUrl',
          label: 'Cover image URL',
          type: 'text',
          admin: { description: 'A public https:// image link. Ignored when an image is uploaded above.' },
          validate: (v: string | null | undefined) => !v || /^https:\/\/\S+$/i.test(v) || 'Enter a full https:// image URL.',
        },
        { name: 'coverAlt', label: 'Cover image description', type: 'text', localized: true, admin: { description: 'What the image shows, for screen readers.' } },
      ],
    },
    { name: 'content', type: 'richText', localized: true },
    {
      name: 'sources',
      type: 'array',
      admin: { description: 'Cite sources for market figures. Cited, dated facts are what AI answers trust.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    faqs(),
    { name: 'author', type: 'relationship', relationTo: 'agents', admin: { position: 'sidebar' } },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'relatedProjects', type: 'relationship', relationTo: 'projects', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
    {
      name: 'allowComments',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Show the reply form. Approved comments stay visible either way.' },
    },
  ],
})

export const Agents = contentCollection({
  slug: 'agents',
  useAsTitle: 'name',
  group: 'People',
  labels: { singular: 'Agent', plural: 'Team' },
  admin: { defaultColumns: ['name', 'jobTitle', 'order', '_status'], description: 'Published members appear on the Our team page.', hidden: hiddenUnlessIn('agents') },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    tenantSlug('name'),
    { name: 'jobTitle', type: 'text', localized: true },
    { name: 'order', type: 'number', label: 'Display order', admin: { position: 'sidebar', description: 'Lower shows first on the team page' } },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: { description: 'Shown whole on the team card, so crop it the way you want it to appear. A portrait with a transparent background and an arch behind it works well.' },
    },
    { name: 'bio', type: 'textarea', localized: true },
    {
      name: 'languages',
      type: 'select',
      hasMany: true,
      options: ['English', 'Arabic', 'Russian', 'French', 'Hindi', 'Urdu', 'Mandarin', 'Persian', 'German', 'Spanish', 'Turkish'],
    },
    {
      type: 'row',
      fields: [
        { name: 'licenseNumber', type: 'text' },
        { name: 'phone', type: 'text' },
        { name: 'whatsapp', type: 'text' },
        { name: 'email', type: 'email' },
      ],
    },
    sameAs,
  ],
})

const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain']

/**
 * Open roles on the Careers page. An editor publishes a role and flips `open`
 * off when it is filled, so the page and the role's own URL stay in step.
 */
export const Jobs = contentCollection({
  slug: 'jobs',
  labels: { singular: 'Job', plural: 'Jobs' },
  group: 'People',
  admin: {
    description: 'Roles shown on the Careers page. Applications arrive under Applications.',
    defaultColumns: ['title', 'team', 'open', '_status'],
    hidden: hiddenUnlessIn('jobs'),
  },
  // Hiring roles open and edit roles; removing one stays with editors and admins.
  access: { read: publishedOrSignedIn, create: canManagePostsAndHiring, update: canManagePostsAndHiring, delete: canEditContent },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    tenantSlug(),
    {
      type: 'row',
      fields: [
        { name: 'team', type: 'text', localized: true, admin: { description: 'The team or function, e.g. Sales, Marketing. Becomes a filter on the page.' } },
        { name: 'experience', type: 'text', localized: true, admin: { description: 'e.g. Minimum 1 year' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'locations', type: 'select', hasMany: true, options: EMIRATES, defaultValue: ['Abu Dhabi'], required: true },
        {
          name: 'workplace',
          type: 'select',
          defaultValue: 'onsite',
          required: true,
          options: [
            { label: 'Onsite', value: 'onsite' },
            { label: 'Hybrid', value: 'hybrid' },
            { label: 'Remote', value: 'remote' },
          ],
        },
        {
          name: 'employment',
          type: 'select',
          defaultValue: 'full-time',
          required: true,
          options: [
            { label: 'Full-time', value: 'full-time' },
            { label: 'Part-time', value: 'part-time' },
            { label: 'Contract', value: 'contract' },
          ],
        },
      ],
    },
    { name: 'summary', type: 'textarea', localized: true, maxLength: 320, admin: { description: 'One or two sentences shown in the vacancy list and search results.' } },
    { name: 'description', type: 'richText', localized: true },
    {
      name: 'open',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Untick when the role is filled. It leaves the list and its page stops resolving.' },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
})
