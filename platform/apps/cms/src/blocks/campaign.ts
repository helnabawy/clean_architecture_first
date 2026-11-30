import type { Block } from 'payload'

import { sectionHeading, variant } from '@/fields'

/**
 * Sections for a campaign page. None of them holds a fact: each reads the
 * campaign's project (Pages → project), so a price changed on the project
 * changes every page that sells it.
 */
const fromProject = 'Filled from the campaign’s project. Only shows on a Campaign page.'

const visibility = {
  name: 'hidden',
  type: 'checkbox',
  defaultValue: false,
  admin: { position: 'sidebar', description: 'Hide this section without deleting it' },
} as const

/** Campaign sections sit in their own group in the block picker. */
const campaignBlock = (b: Block): Block => ({ ...b, admin: { ...b.admin, group: 'Campaign (filled from the project)' }, fields: [...b.fields, visibility] })

export const ProjectHero = campaignBlock({
  slug: 'projectHero',
  interfaceName: 'ProjectHeroBlock',
  labels: { singular: 'Project hero', plural: 'Project heroes' },
  fields: [
    variant([
      { label: 'Split: render beside the facts', value: 'split' },
      { label: 'Full screen: the render behind the facts', value: 'full' },
    ]),
    {
      name: 'heading',
      type: 'text',
      localized: true,
      admin: { description: `The page’s h1. Leave empty to use the project title. ${fromProject}` },
    },
    { name: 'subheading', type: 'textarea', localized: true, admin: { description: 'Leave empty to use the project summary.' } },
    { name: 'media', type: 'upload', relationTo: 'media', admin: { description: 'Leave empty to use the project cover.' } },
  ],
})

export const Incentives = campaignBlock({
  slug: 'incentives',
  interfaceName: 'IncentivesBlock',
  labels: { singular: 'Launch incentives', plural: 'Launch incentives' },
  fields: [...sectionHeading],
})

export const UnitSchedule = campaignBlock({
  slug: 'unitSchedule',
  interfaceName: 'UnitScheduleBlock',
  labels: { singular: 'Unit schedule', plural: 'Unit schedules' },
  fields: [
    variant([
      { label: 'Register with preview', value: 'register' },
      { label: 'Cards', value: 'cards' },
    ]),
    ...sectionHeading,
  ],
})

export const PaymentPlan = campaignBlock({
  slug: 'paymentPlan',
  interfaceName: 'PaymentPlanBlock',
  labels: { singular: 'Payment plan', plural: 'Payment plans' },
  fields: [...sectionHeading, { name: 'note', type: 'text', localized: true, admin: { description: 'Small print under the plan' } }],
})

export const AmenityGroups = campaignBlock({
  slug: 'amenityGroups',
  interfaceName: 'AmenityGroupsBlock',
  labels: { singular: 'Amenity chapters', plural: 'Amenity chapters' },
  fields: [...sectionHeading],
})

export const ProjectLocation = campaignBlock({
  slug: 'projectLocation',
  interfaceName: 'ProjectLocationBlock',
  labels: { singular: 'Project location', plural: 'Project locations' },
  fields: [...sectionHeading, { name: 'media', type: 'upload', relationTo: 'media', admin: { description: 'Masterplan or aerial view' } }],
})

export const ProjectSlider = campaignBlock({
  slug: 'projectSlider',
  interfaceName: 'ProjectSliderBlock',
  labels: { singular: 'Image slider', plural: 'Image sliders' },
  fields: [
    ...sectionHeading,
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: {
        description:
          'Full-width slides. Upload the largest render you have (at least 3,000px wide); the image caption, or its description, shows under each slide. Leave empty to use the project gallery.',
      },
    },
  ],
})

export const CAMPAIGN_BLOCKS: Block[] = [ProjectHero, Incentives, UnitSchedule, ProjectSlider, PaymentPlan, AmenityGroups, ProjectLocation]
