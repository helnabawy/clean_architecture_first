import { slugField, type ArrayField, type Field, type TextField } from 'payload'
import { contrastRatio, hexToRgb } from '@platform/theme'

/** Slugs are unique per tenant, enforced by a compound index on each collection. */
export const tenantSlug = (useAsSlug = 'title') => slugField({ useAsSlug, disableUnique: true })

export const slugIndex = [{ fields: ['slug', 'tenant'], unique: true }]

export const faqs = (name = 'faqs'): ArrayField => ({
  name,
  type: 'array',
  labels: { singular: 'Question', plural: 'FAQs' },
  admin: {
    description: 'Short, direct answers. They render as an FAQ section and FAQPage structured data for search and AI answers.',
  },
  fields: [
    { name: 'question', type: 'text', required: true, localized: true },
    { name: 'answer', type: 'textarea', required: true, localized: true },
  ],
})

/** Dated, sourced facts: one source of truth so stats never contradict each other. */
export const facts = (name = 'facts'): ArrayField => ({
  name,
  type: 'array',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'value', type: 'text', required: true, localized: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'asOf', type: 'date', admin: { date: { pickerAppearance: 'monthOnly' } } },
        { name: 'source', type: 'text' },
      ],
    },
  ],
})

export const sameAs: Field = {
  name: 'sameAs',
  type: 'array',
  admin: { description: 'Official profiles of this entity (LinkedIn, Wikipedia, Google Business…). Used for entity linking.' },
  fields: [{ name: 'url', type: 'text', required: true }],
}

/** Plain lat/lng (no PostGIS needed); radius search can use a bounding box. */
export const geo: Field = {
  name: 'geo',
  type: 'group',
  label: 'Coordinates',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'lat', type: 'number', min: -90, max: 90, admin: { step: 0.000001 } },
        { name: 'lng', type: 'number', min: -180, max: 180, admin: { step: 0.000001 } },
      ],
    },
  ],
}

/** Shared "variant" select so every block exposes layout choices the same way. */
export const variant = (options: { label: string; value: string }[], defaultValue = options[0]!.value): Field => ({
  name: 'variant',
  type: 'select',
  options,
  defaultValue,
  required: true,
  admin: { description: 'Layout of this section' },
})

export const sectionHeading: Field[] = [
  { name: 'heading', type: 'text', localized: true },
  { name: 'intro', type: 'textarea', localized: true },
]

export const link: Field = {
  name: 'link',
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', localized: true },
        {
          name: 'type',
          type: 'select',
          defaultValue: 'internal',
          options: [
            { label: 'Page or content', value: 'internal' },
            { label: 'Custom URL', value: 'custom' },
            { label: 'WhatsApp', value: 'whatsapp' },
            { label: 'Phone call', value: 'phone' },
          ],
        },
      ],
    },
    {
      name: 'reference',
      type: 'relationship',
      relationTo: ['pages', 'projects', 'areas', 'developers', 'posts'],
      admin: { condition: (_, s) => s?.type === 'internal' },
    },
    { name: 'url', type: 'text', admin: { condition: (_, s) => s?.type === 'custom' } },
  ],
}

/**
 * A place's own colour (an island, a district). Sections about it are painted
 * with it, so it must carry light text: at least 7:1 against white.
 */
export const paint: TextField = {
  name: 'paint',
  type: 'text',
  label: 'Paint colour',
  admin: { description: 'Hex colour, e.g. #1d3a6e. Must be dark enough for white text.' },
  validate: (value: unknown) => {
    if (!value) return true
    if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) return 'Use a 6-digit hex colour like #1d3a6e'
    const ratio = contrastRatio(hexToRgb(value), hexToRgb('#ffffff'))
    return ratio >= 7 || `Too light for white text (${ratio.toFixed(1)}:1, needs 7:1). Try a darker shade.`
  },
}
