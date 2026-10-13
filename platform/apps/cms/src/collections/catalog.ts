import { facts, faqs, geo, paint, sameAs, tenantSlug } from '@/fields'
import { PAGE_BLOCKS } from '@/blocks'
import { contentCollection } from './content'

export const Pages = contentCollection({
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    description: 'Home, About, Contact, Privacy and any other page, assembled from sections.',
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
      ],
    },
    { name: 'layout', type: 'blocks', blocks: PAGE_BLOCKS, admin: { initCollapsed: true } },
  ],
})

export const Areas = contentCollection({
  slug: 'areas',
  useAsTitle: 'name',
  labels: { singular: 'Area', plural: 'Areas' },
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
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    tenantSlug('name'),
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'summary', type: 'textarea', localized: true, maxLength: 320 },
    { name: 'about', type: 'richText', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'founded', type: 'number' },
        { name: 'headquarters', type: 'text', localized: true },
        { name: 'website', type: 'text' },
      ],
    },
    sameAs,
    { name: 'partner', type: 'checkbox', admin: { position: 'sidebar', description: 'Show in partner logos' } },
  ],
})

export const Listings = contentCollection({
  slug: 'listings',
  labels: { singular: 'Listing', plural: 'Listings (buy & rent)' },
  admin: { defaultColumns: ['title', 'action', 'price', 'availability', '_status'] },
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
    { name: 'summary', type: 'textarea', localized: true, maxLength: 320 },
    { name: 'description', type: 'richText', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media', required: true },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    geo,
  ],
})

export const Posts = contentCollection({
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Blog posts' },
  admin: { defaultColumns: ['title', 'publishedAt', '_status'] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    tenantSlug(),
    { name: 'excerpt', type: 'textarea', localized: true, maxLength: 320 },
    { name: 'cover', type: 'upload', relationTo: 'media' },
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
  ],
})

export const Agents = contentCollection({
  slug: 'agents',
  useAsTitle: 'name',
  group: 'People',
  labels: { singular: 'Agent', plural: 'Team' },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    tenantSlug('name'),
    { name: 'jobTitle', type: 'text', localized: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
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
