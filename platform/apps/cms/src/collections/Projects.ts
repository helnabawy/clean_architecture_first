import type { Validate } from 'payload'

import { hiddenUnlessIn } from '@/access/roles'
import { facts, faqs, geo, paint, tenantSlug } from '@/fields'
import { contentCollection } from './content'

export const AMENITIES = [
  'pool',
  'gym',
  'beach-access',
  'golf',
  'parks',
  'kids-play',
  'retail',
  'clubhouse',
  'concierge',
  'covered-parking',
  'smart-home',
  'sea-view',
  'marina',
  'schools-nearby',
  'mosque-nearby',
  'jogging-track',
].map((v) => ({ label: v.replace(/-/g, ' '), value: v }))

const totalsHundred: Validate = (rows: unknown) => {
  if (!Array.isArray(rows) || rows.length === 0) return true
  const sum = rows.reduce((acc: number, r: { percent?: number }) => acc + (Number(r?.percent) || 0), 0)
  return Math.abs(sum - 100) < 0.01 || `Payment plan milestones add up to ${sum}%, not 100%`
}

export const Projects = contentCollection({
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  admin: {
    defaultColumns: ['title', 'area', 'developer', 'status', '_status'],
    listSearchableFields: ['title', 'permitNumber'],
    hidden: hiddenUnlessIn('projects'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    tenantSlug(),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'developer', type: 'relationship', relationTo: 'developers', required: true },
                { name: 'area', type: 'relationship', relationTo: 'areas', required: true },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'status',
                  label: 'Project status',
                  type: 'select',
                  // Drafts already own enum_projects_status (for _status).
                  enumName: 'enum_projects_construction_status',
                  admin: { components: { Cell: '/components/admin/ProjectStatusCell#ProjectStatusCell' } },
                  required: true,
                  defaultValue: 'off-plan',
                  options: [
                    { label: 'Off-plan', value: 'off-plan' },
                    { label: 'Under construction', value: 'under-construction' },
                    { label: 'Ready', value: 'ready' },
                  ],
                },
                { name: 'handover', type: 'date', admin: { date: { pickerAppearance: 'monthOnly' } } },
                { name: 'permitNumber', type: 'text', admin: { description: 'Regulator advertising permit number' } },
                { name: 'projectNumber', type: 'text', admin: { description: 'Regulator project registration number' } },
              ],
            },
            {
              name: 'exclusive',
              type: 'checkbox',
              admin: { description: 'Show in the agency’s Exclusives collection' },
            },
            {
              name: 'summary',
              type: 'textarea',
              localized: true,
              required: true,
              maxLength: 320,
              admin: {
                description:
                  'Answer-first summary (≤ 320 chars): what, where, by whom, from what price. Used on cards, in meta descriptions and in llms.txt.',
              },
            },
            { name: 'description', type: 'richText', localized: true },
          ],
        },
        {
          label: 'Price & units',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'priceFrom', type: 'number', min: 0 },
                { name: 'currency', type: 'select', defaultValue: 'AED', options: ['AED', 'USD', 'EUR', 'SAR', 'EGP'] },
                { name: 'priceOnRequest', type: 'checkbox', label: 'Price on request' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'sizeFrom', type: 'number', admin: { description: 'sq ft' } },
                { name: 'sizeTo', type: 'number', admin: { description: 'sq ft' } },
                { name: 'bedroomsFrom', type: 'number', min: 0, admin: { description: '0 = studio' } },
                { name: 'bedroomsTo', type: 'number', min: 0 },
              ],
            },
            {
              name: 'propertyTypes',
              type: 'select',
              hasMany: true,
              options: ['apartment', 'villa', 'townhouse', 'penthouse', 'duplex', 'plot', 'office', 'retail'].map((v) => ({
                label: v,
                value: v,
              })),
            },
            {
              name: 'unitTypes',
              type: 'array',
              labels: { singular: 'Unit type', plural: 'Unit types' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true, localized: true },
                    { name: 'bedrooms', type: 'number', min: 0 },
                    { name: 'sizeFrom', type: 'number' },
                    { name: 'sizeTo', type: 'number' },
                    { name: 'priceFrom', type: 'number' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'category',
                      type: 'text',
                      localized: true,
                      admin: { description: 'Groups unit types in the schedule, e.g. Inland, Waterfront' },
                    },
                    { name: 'plotSize', type: 'number', admin: { description: 'Plot area, sq ft (villas and townhouses)' } },
                    { name: 'totalUnits', type: 'number', min: 0, admin: { description: 'Units of this type in the release' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Render of this unit type' } },
                    { name: 'floorPlan', type: 'upload', relationTo: 'media' },
                  ],
                },
              ],
            },
            {
              name: 'paymentPlan',
              type: 'array',
              labels: { singular: 'Milestone', plural: 'Payment plan' },
              validate: totalsHundred,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, localized: true },
                    { name: 'percent', type: 'number', required: false, min: 0, max: 100 },
                    {
                      name: 'when',
                      type: 'text',
                      localized: true,
                      admin: { description: 'How it is paid, e.g. "5% every 5 months for 25 months"' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'incentives',
              type: 'array',
              labels: { singular: 'Incentive', plural: 'Launch incentives' },
              admin: { description: 'The developer’s stated offer for this release, e.g. "5 years" + "service-charge waiver".' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'figure', type: 'text', required: true, localized: true },
                    { name: 'label', type: 'text', required: true, localized: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Media',
          fields: [
            { name: 'cover', type: 'upload', relationTo: 'media', required: true },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  localized: true,
                  admin: { description: 'The project’s own wordmark, light on transparent. Shown on its campaign page.' },
                },
                {
                  ...paint,
                  admin: { description: 'The project’s brand colour, e.g. #0a193d. Grounds its campaign page. Must carry white text.' },
                },
              ],
            },
            { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
            { name: 'videoUrl', type: 'text' },
            {
              name: 'brochure',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'PDF, delivered after the visitor leaves contact details' },
            },
            {
              name: 'brochureLink',
              type: 'text',
              localized: true,
              admin: {
                description:
                  'Or a link to the brochure hosted elsewhere (e.g. a Google Drive direct-download link), one per language. Used instead of the PDF above when set.',
              },
              validate: (v: unknown) =>
                v == null || v === '' || (typeof v === 'string' && /^https:\/\/\S+$/.test(v)) || 'Must be a full https:// link',
            },
          ],
        },
        {
          label: 'Location & amenities',
          fields: [
            geo,
            { name: 'address', type: 'text', localized: true },
            {
              name: 'nearby',
              type: 'array',
              labels: { singular: 'Nearby place', plural: 'Nearby places' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'place', type: 'text', required: true, localized: true },
                    { name: 'minutes', type: 'number', required: true },
                    { name: 'mode', type: 'select', defaultValue: 'drive', options: ['drive', 'walk'] },
                  ],
                },
              ],
            },
            { name: 'amenities', type: 'select', hasMany: true, options: AMENITIES },
            {
              name: 'amenityGroups',
              type: 'array',
              labels: { singular: 'Amenity group', plural: 'Amenity groups' },
              admin: { description: 'The developer’s amenity list as it is grouped in the brochure, each with one render.' },
              fields: [
                { name: 'title', type: 'text', required: true, localized: true },
                { name: 'items', type: 'textarea', localized: true, admin: { description: 'One amenity per line' } },
                { name: 'image', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Answers',
          description: 'Structured facts and FAQs feed search snippets, AI answers and the project page.',
          fields: [facts('keyFacts'), faqs()],
        },
      ],
    },
    {
      name: 'related',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Leave empty to suggest projects in the same area automatically' },
    },
  ],
})
