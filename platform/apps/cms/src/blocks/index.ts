import type { Block } from 'payload'

import { facts, faqs, link, sectionHeading, variant } from '@/fields'
import { CAMPAIGN_BLOCKS } from './campaign'

const visibility = {
  name: 'hidden',
  type: 'checkbox',
  defaultValue: false,
  admin: { position: 'sidebar', description: 'Hide this section without deleting it' },
} as const

const block = (b: Block): Block => ({ ...b, fields: [...b.fields, visibility] })

export const Hero = block({
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    variant([
      { label: 'Exclusives (one project at a time)', value: 'exclusives' },
      { label: 'Full-bleed image', value: 'image' },
      { label: 'Video loop', value: 'video' },
      { label: 'Split: text and image', value: 'split' },
      { label: 'Search first', value: 'search' },
    ], 'image'),
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'subheading', type: 'textarea', localized: true },
    { name: 'media', type: 'upload', relationTo: 'media', admin: { description: 'Loads first, so keep it under ~250 KB' } },
    { name: 'video', type: 'upload', relationTo: 'media', admin: { condition: (_, s) => s?.variant === 'video' } },
    { name: 'actions', type: 'array', maxRows: 2, fields: [link] },
    { name: 'showSearch', type: 'checkbox', defaultValue: false },
    {
      name: 'exclusives',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      maxRows: 5,
      admin: {
        condition: (_, s) => s?.variant === 'exclusives',
        description: 'Leave empty to show every project marked Exclusive',
      },
    },
  ],
})

export const ProjectGrid = block({
  slug: 'projectGrid',
  interfaceName: 'ProjectGridBlock',
  fields: [
    variant([
      { label: 'Grid', value: 'grid' },
      { label: 'Spotlight (one large + list)', value: 'spotlight' },
      { label: 'Horizontal rail', value: 'rail' },
    ]),
    ...sectionHeading,
    {
      name: 'source',
      type: 'radio',
      defaultValue: 'query',
      options: [
        { label: 'Filter automatically', value: 'query' },
        { label: 'Pick projects', value: 'manual' },
      ],
    },
    {
      name: 'filter',
      type: 'group',
      admin: { condition: (_, s) => s?.source === 'query' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'exclusiveOnly', type: 'checkbox' },
            {
              name: 'status',
              type: 'select',
              hasMany: true,
              options: ['off-plan', 'under-construction', 'ready'].map((v) => ({ label: v, value: v })),
            },
          ],
        },
        { name: 'areas', type: 'relationship', relationTo: 'areas', hasMany: true },
        { name: 'developers', type: 'relationship', relationTo: 'developers', hasMany: true },
        { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 24 },
      ],
    },
    {
      name: 'projects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      admin: { condition: (_, s) => s?.source === 'manual' },
    },
    { name: 'cta', type: 'group', fields: [link] },
  ],
})

export const AreaTiles = block({
  slug: 'areaTiles',
  interfaceName: 'AreaTilesBlock',
  fields: [
    variant([
      { label: 'Mosaic', value: 'mosaic' },
      { label: 'Even grid', value: 'grid' },
      { label: 'Map with list', value: 'map' },
    ]),
    ...sectionHeading,
    { name: 'areas', type: 'relationship', relationTo: 'areas', hasMany: true, required: true },
  ],
})

export const Stats = block({
  slug: 'stats',
  interfaceName: 'StatsBlock',
  fields: [
    variant([
      { label: 'Inline row', value: 'row' },
      { label: 'Large numerals', value: 'large' },
    ]),
    ...sectionHeading,
    {
      name: 'useBrandFacts',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Use the dated facts from Brand settings, so numbers stay consistent everywhere' },
    },
    { ...facts('items'), admin: { condition: (_, s) => !s?.useBrandFacts } },
  ],
})

export const Reviews = block({
  slug: 'reviews',
  interfaceName: 'ReviewsBlock',
  fields: [
    variant([
      { label: 'Carousel', value: 'carousel' },
      { label: 'Wall', value: 'wall' },
      { label: 'Single quote', value: 'quote' },
    ]),
    ...sectionHeading,
    {
      name: 'googlePlaceId',
      type: 'text',
      label: 'Google Place ID',
      admin: {
        description:
          'Shows the reviews and the overall rating live from Google Maps instead of the Testimonials collection. Find it with Google’s Place ID Finder, e.g. ChIJ… Left empty, or if Google cannot be reached, the approved testimonials are shown.',
      },
    },
    { name: 'showRating', type: 'checkbox', defaultValue: true },
    { name: 'minRating', type: 'number', min: 1, max: 5, defaultValue: 4 },
    { name: 'limit', type: 'number', defaultValue: 6 },
    {
      name: 'aggregate',
      type: 'group',
      admin: {
        condition: (_, s) => s?.showRating !== false,
        description: 'The overall score as the review site reports it. Enter the real figure; it is never calculated from the quotes shown here.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'score', type: 'number', min: 0, max: 5, admin: { step: 0.1 } },
            { name: 'count', type: 'number', min: 0, label: 'Number of reviews' },
            { name: 'source', type: 'select', defaultValue: 'google', options: ['google', 'manual', 'propertyfinder', 'bayut'] },
          ],
        },
        { name: 'profileName', type: 'text', admin: { description: 'The listing name, e.g. the business as it appears on Google' } },
        { name: 'profileUrl', type: 'text' },
      ],
    },
  ],
})

export const VideoBlock = block({
  slug: 'video',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Video', plural: 'Videos' },
  fields: [
    variant([
      { label: 'Full width', value: 'full' },
      { label: 'Inside the reading column', value: 'contained' },
    ], 'full'),
    ...sectionHeading,
    { name: 'video', type: 'upload', relationTo: 'media', admin: { description: 'An MP4 or WebM file' } },
    { name: 'poster', type: 'upload', relationTo: 'media', admin: { description: 'The still shown before it plays' } },
    {
      name: 'embedUrl',
      type: 'text',
      admin: { description: 'Use instead of a file: paste a YouTube or Vimeo link as copied, e.g. youtube.com/watch?v=… (a start time like &t=92s is kept)' },
      validate: (value: unknown) =>
        !value ||
        /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com|player\.vimeo\.com)\//i.test(String(value).trim()) ||
        'Paste a YouTube or Vimeo link',
    },
    { name: 'autoplay', type: 'checkbox', defaultValue: false, admin: { description: 'Plays muted and looping, with no sound' } },
  ],
})

export const ImageBand = block({
  slug: 'imageBand',
  interfaceName: 'ImageBandBlock',
  labels: { singular: 'Image band', plural: 'Image bands' },
  fields: [
    variant([
      { label: 'Full width', value: 'full' },
      { label: 'Inside the page width', value: 'contained' },
    ], 'contained'),
    ...sectionHeading,
    { name: 'media', type: 'upload', relationTo: 'media', required: true },
    { name: 'caption', type: 'text', localized: true },
    { name: 'link', type: 'group', fields: [link] },
  ],
})

export const Logos = block({
  slug: 'logos',
  interfaceName: 'LogosBlock',
  labels: { singular: 'Partner logos', plural: 'Partner logos' },
  fields: [
    variant([
      { label: 'Static grid', value: 'grid' },
      { label: 'Slow marquee', value: 'marquee' },
    ]),
    ...sectionHeading,
    { name: 'developers', type: 'relationship', relationTo: 'developers', hasMany: true },
  ],
})

export const RichText = block({
  slug: 'richText',
  interfaceName: 'RichTextBlock',
  fields: [
    variant([
      { label: 'Reading column', value: 'prose' },
      { label: 'Two columns: heading and text', value: 'split' },
      { label: 'Side by side: one column per sub-heading', value: 'columns' },
    ]),
    ...sectionHeading,
    { name: 'content', type: 'richText', localized: true },
    { name: 'media', type: 'upload', relationTo: 'media' },
  ],
})

export const LeadForm = block({
  slug: 'leadForm',
  interfaceName: 'LeadFormBlock',
  fields: [
    variant([
      { label: 'Inline band', value: 'band' },
      { label: 'Card with agent', value: 'agent' },
      { label: 'Split with image', value: 'split' },
    ]),
    ...sectionHeading,
    {
      name: 'intent',
      type: 'select',
      defaultValue: 'consultation',
      options: [
        { label: 'Free consultation', value: 'consultation' },
        { label: 'Request a call', value: 'callback' },
        { label: 'Book a viewing', value: 'viewing' },
        { label: 'Download brochure', value: 'brochure' },
      ],
    },
    { name: 'agent', type: 'relationship', relationTo: 'agents' },
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, s) => s?.variant !== 'band',
        description: 'The photograph beside the form. Use this when the picture is not tied to a named agent.',
      },
    },
    { name: 'submitLabel', type: 'text', localized: true },
    { name: 'successMessage', type: 'text', localized: true },
    { name: 'showWhatsApp', type: 'checkbox', defaultValue: true },
  ],
})

export const FAQ = block({
  slug: 'faq',
  interfaceName: 'FAQBlock',
  fields: [variant([{ label: 'Accordion', value: 'accordion' }, { label: 'Two columns', value: 'columns' }]), ...sectionHeading, faqs('items')],
})

export const KeyFacts = block({
  slug: 'keyFacts',
  interfaceName: 'KeyFactsBlock',
  labels: { singular: 'Key facts', plural: 'Key facts' },
  fields: [
    variant([{ label: 'Table', value: 'table' }, { label: 'Tiles', value: 'tiles' }]),
    ...sectionHeading,
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      admin: { description: 'One or two sentences that answer "what is this?" directly. AI search engines quote this.' },
    },
    facts('items'),
  ],
})

export const CTA = block({
  slug: 'cta',
  interfaceName: 'CTABlock',
  fields: [
    variant([{ label: 'Band', value: 'band' }, { label: 'Image background', value: 'image' }]),
    ...sectionHeading,
    { name: 'media', type: 'upload', relationTo: 'media' },
    { name: 'actions', type: 'array', maxRows: 2, fields: [link] },
  ],
})

export const Gallery = block({
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  fields: [
    variant([
      { label: 'Masonry', value: 'masonry' },
      { label: 'Filmstrip', value: 'strip' },
      { label: 'Slideshow with thumbnails', value: 'slideshow' },
    ]),
    ...sectionHeading,
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, required: true },
  ],
})

export const Team = block({
  slug: 'team',
  interfaceName: 'TeamBlock',
  fields: [
    variant([{ label: 'Portrait grid', value: 'grid' }, { label: 'Compact list', value: 'list' }]),
    ...sectionHeading,
    { name: 'agents', type: 'relationship', relationTo: 'agents', hasMany: true, admin: { description: 'Leave empty to show every published team member, in display order.' } },
  ],
})

export const ContactDetails = block({
  slug: 'contactDetails',
  interfaceName: 'ContactDetailsBlock',
  fields: [
    variant([{ label: 'With map', value: 'map' }, { label: 'Cards', value: 'cards' }]),
    ...sectionHeading,
  ],
})

export const Features = block({
  slug: 'features',
  interfaceName: 'FeaturesBlock',
  labels: { singular: 'Reasons list', plural: 'Reasons lists' },
  fields: [
    variant([
      { label: 'Ruled list: title beside text', value: 'list' },
      { label: 'Values: large words in a row', value: 'values' },
    ]),
    ...sectionHeading,
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Reason', plural: 'Reasons' },
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
  ],
})

export const Quotes = block({
  slug: 'quotes',
  interfaceName: 'QuotesBlock',
  labels: { singular: 'Team quotes', plural: 'Team quotes' },
  fields: [
    ...sectionHeading,
    {
      name: 'items',
      type: 'array',
      admin: { description: 'Real quotes from your own people, with their permission. The section hides while this is empty.' },
      fields: [
        { name: 'quote', type: 'textarea', required: true, localized: true },
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'role', type: 'text', localized: true },
          ],
        },
        { name: 'photo', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
})

export const Vacancies = block({
  slug: 'vacancies',
  interfaceName: 'VacanciesBlock',
  fields: [
    ...sectionHeading,
    {
      name: 'emptyText',
      type: 'text',
      localized: true,
      admin: { description: 'Shown when no role is open. Leave empty for the default wording.' },
    },
  ],
})

export const Process = block({
  slug: 'process',
  interfaceName: 'ProcessBlock',
  labels: { singular: 'Hiring process', plural: 'Hiring process' },
  fields: [
    ...sectionHeading,
    {
      name: 'steps',
      type: 'array',
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
  ],
})

export const Application = block({
  slug: 'application',
  interfaceName: 'ApplicationBlock',
  labels: { singular: 'CV application form', plural: 'CV application forms' },
  fields: [
    ...sectionHeading,
    { name: 'portrait', type: 'upload', relationTo: 'media', admin: { description: 'Photograph beside the form (optional)' } },
    { name: 'submitLabel', type: 'text', localized: true },
    { name: 'successMessage', type: 'text', localized: true },
  ],
})

export const PAGE_BLOCKS: Block[] = [
  Hero,
  ProjectGrid,
  AreaTiles,
  Stats,
  Reviews,
  Logos,
  RichText,
  KeyFacts,
  FAQ,
  LeadForm,
  CTA,
  VideoBlock,
  ImageBand,
  Gallery,
  Team,
  ContactDetails,
  Features,
  Quotes,
  Vacancies,
  Process,
  Application,
  ...CAMPAIGN_BLOCKS,
]
