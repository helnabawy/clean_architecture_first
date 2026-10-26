import { APIError, type CollectionConfig, type Field } from 'payload'
import { compileTheme, FONT_PAIRINGS, PRESETS, type ThemeTokens } from '@platform/theme'

import { anyone, canAdminTenant, hiddenUnlessIn } from '@/access/roles'
import { facts, geo, link, sameAs } from '@/fields'
import { revalidateAfterChange } from '@/hooks/revalidate'
import { PREVIEW_BREAKPOINTS, previewURL } from '../content'

/**
 * One document per tenant (the multi-tenant plugin's `isGlobal`). Each one is
 * versioned with drafts, so changes can be previewed site-wide before publishing.
 */
function tenantGlobal(config: CollectionConfig): CollectionConfig {
  return {
    ...config,
    access: { read: anyone, create: canAdminTenant, update: canAdminTenant, delete: canAdminTenant },
    versions: { drafts: { autosave: { interval: 400 } }, maxPerDoc: 30 },
    admin: {
      group: 'Site identity',
      hidden: hiddenUnlessIn(config.slug),
      livePreview: {
        url: ({ data, locale }) => previewURL('pages', { ...data, slug: 'home' }, locale.code),
        breakpoints: PREVIEW_BREAKPOINTS,
      },
      ...config.admin,
    },
    hooks: { ...config.hooks, afterChange: [...(config.hooks?.afterChange ?? []), revalidateAfterChange(config.slug)] },
  }
}

export const Brand = tenantGlobal({
  slug: 'brand',
  labels: { singular: 'Brand', plural: 'Brand' },
  admin: { useAsTitle: 'siteName' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'siteName', type: 'text', required: true, localized: true },
                { name: 'legalName', type: 'text' },
              ],
            },
            { name: 'tagline', type: 'text', localized: true },
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              maxLength: 320,
              admin: { description: 'Who you are in two sentences. Default meta description and the opening of llms.txt.' },
            },
            {
              type: 'row',
              fields: [
                { name: 'logo', type: 'upload', relationTo: 'media' },
                { name: 'logoOnDark', type: 'upload', relationTo: 'media' },
                { name: 'favicon', type: 'upload', relationTo: 'media' },
              ],
            },
            { name: 'foundingYear', type: 'number' },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text' },
                { name: 'whatsapp', type: 'text', admin: { description: 'International format, digits only' } },
                { name: 'email', type: 'email' },
              ],
            },
            { name: 'address', type: 'textarea', localized: true },
            geo,
            { name: 'openingHours', type: 'text', admin: { description: 'e.g. Mo-Sa 09:00-19:00' } },
            {
              name: 'socials',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: ['instagram', 'facebook', 'linkedin', 'x', 'youtube', 'tiktok', 'google-business'],
                    },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Facts & licences',
          description: 'The single source of truth for company numbers, used by every stats section and by AI-facing summaries.',
          fields: [
            facts(),
            {
              name: 'licenses',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'authority', type: 'text', required: true },
                    { name: 'number', type: 'text', required: true },
                  ],
                },
              ],
            },
            sameAs,
          ],
        },
      ],
    },
  ],
})

const hueField = (name: string, label: string): Field => ({
  name,
  type: 'number',
  label,
  required: true,
  min: 0,
  max: 360,
  admin: { step: 1 },
})
const chromaField = (name: string, label: string): Field => ({
  name,
  type: 'number',
  label,
  required: true,
  min: 0,
  max: 0.37,
  admin: { step: 0.005 },
})

export const Themes = tenantGlobal({
  slug: 'themes',
  labels: { singular: 'Theme', plural: 'Theme' },
  admin: {
    useAsTitle: 'name',
    description: 'Colours, type and shape for the website and this portal. Unreadable combinations are corrected automatically.',
  },
  fields: [
    { name: 'name', type: 'text', defaultValue: 'Site theme' },
    {
      name: 'preset',
      type: 'select',
      options: Object.entries(PRESETS).map(([value, p]) => ({ label: p.label, value })),
      admin: { description: 'Start from a preset, then fine-tune below' },
    },
    {
      type: 'row',
      fields: [hueField('brandHue', 'Brand hue'), chromaField('brandChroma', 'Brand vividness')],
    },
    {
      type: 'row',
      fields: [hueField('accentHue', 'Accent hue'), chromaField('accentChroma', 'Accent vividness')],
    },
    {
      type: 'row',
      fields: [hueField('actionHue', 'Action hue'), chromaField('actionChroma', 'Action vividness')],
    },
    {
      type: 'row',
      fields: [
        { name: 'neutralTint', type: 'number', min: 0, max: 1, defaultValue: 0.25, admin: { step: 0.05 } },
        {
          name: 'neutralHue',
          type: 'number',
          min: 0,
          max: 360,
          admin: { step: 1, description: 'Hue of the page ground and greys. Leave empty to follow the brand hue; ~80 gives warm limewash.' },
        },
        { name: 'mode', type: 'select', defaultValue: 'light', options: ['light', 'dark'] },
        { name: 'radius', type: 'select', defaultValue: 'soft', options: ['sharp', 'soft', 'round'] },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'density', type: 'select', defaultValue: 'comfortable', options: ['compact', 'comfortable', 'airy'] },
        { name: 'buttonStyle', type: 'select', defaultValue: 'solid', options: ['solid', 'outline', 'underline'] },
        {
          name: 'fontPairing',
          type: 'select',
          defaultValue: 'plex',
          options: FONT_PAIRINGS.map((p) => ({ label: p.label, value: p.id })),
        },
      ],
    },
    {
      name: 'portal',
      type: 'group',
      label: 'Admin portal',
      fields: [
        { name: 'applyToPortal', type: 'checkbox', defaultValue: true, label: 'Use brand colours in this portal' },
        { name: 'portalMode', type: 'select', defaultValue: 'auto', options: ['auto', 'light', 'dark'] },
      ],
    },
    {
      name: 'compiled',
      type: 'group',
      admin: { readOnly: true, description: 'Generated on save' },
      fields: [
        { name: 'css', type: 'code', admin: { language: 'css' } },
        { name: 'fontHref', type: 'text' },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        // Applying a preset copies its values; editors then fine-tune from there.
        if (data.preset && data.preset !== originalDoc?.preset) {
          const t = PRESETS[data.preset]?.tokens
          if (t) Object.assign(data, toFields(t))
        }
        const theme = compileTheme(toTokens(data))
        if (theme.issues.length) {
          throw new APIError(`Theme fails contrast: ${theme.issues.map((i) => i.label).join(', ')}`, 400, undefined, true)
        }
        data.compiled = { css: theme.declarations, fontHref: theme.fontHref }
        return data
      },
    ],
  },
})

export function toTokens(d: Record<string, unknown>): Partial<ThemeTokens> {
  return {
    brand: { hue: Number(d.brandHue), chroma: Number(d.brandChroma) },
    accent: { hue: Number(d.accentHue), chroma: Number(d.accentChroma) },
    ...(d.actionHue != null && d.actionChroma != null
      ? { action: { hue: Number(d.actionHue), chroma: Number(d.actionChroma) } }
      : {}),
    neutralTint: d.neutralTint as number,
    ...(d.neutralHue != null ? { neutralHue: Number(d.neutralHue) } : {}),
    mode: d.mode as ThemeTokens['mode'],
    radius: d.radius as ThemeTokens['radius'],
    density: d.density as ThemeTokens['density'],
    buttonStyle: d.buttonStyle as ThemeTokens['buttonStyle'],
    fontPairing: d.fontPairing as ThemeTokens['fontPairing'],
  }
}

export function toFields(t: ThemeTokens) {
  return {
    brandHue: t.brand.hue,
    brandChroma: t.brand.chroma,
    accentHue: t.accent.hue,
    accentChroma: t.accent.chroma,
    actionHue: t.action.hue,
    actionChroma: t.action.chroma,
    neutralTint: t.neutralTint,
    neutralHue: t.neutralHue ?? null,
    mode: t.mode,
    radius: t.radius,
    density: t.density,
    buttonStyle: t.buttonStyle,
    fontPairing: t.fontPairing,
  }
}

const navItem: Field[] = [
  link,
  {
    name: 'children',
    type: 'array',
    labels: { singular: 'Sub-item', plural: 'Sub-items' },
    fields: [link, { name: 'description', type: 'text', localized: true }],
  },
]

/** AI chat settings appear only once the tenant turns the chat on. */
const whenChatOn = { condition: (_: unknown, s: { enabled?: boolean }) => s?.enabled === true }

export const Navigation = tenantGlobal({
  slug: 'navigation',
  labels: { singular: 'Navigation', plural: 'Navigation' },
  fields: [
    { name: 'header', type: 'array', fields: navItem, admin: { description: 'Items with sub-items become menus' } },
    {
      name: 'headerCta',
      type: 'group',
      label: 'Header button',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Show a button in the header',
          defaultValue: true,
          admin: { description: 'Leave the link empty to use WhatsApp with the Brand number' },
        },
        { ...link, admin: { condition: (_, s) => s?.enabled !== false } } as Field,
      ],
    },
    {
      name: 'footerColumns',
      type: 'array',
      fields: [
        { name: 'heading', type: 'text', localized: true },
        { name: 'links', type: 'array', fields: [link] },
      ],
    },
    {
      name: 'legal',
      type: 'array',
      admin: { description: 'Privacy, Terms, Cookies…' },
      fields: [link],
    },
    {
      name: 'floatingWhatsApp',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Floating WhatsApp button using the Brand number' },
    },
    {
      name: 'aiChat',
      type: 'group',
      label: 'AI chat',
      admin: { description: 'Optional. When on, the chat takes the floating spot and WhatsApp moves inside it.' },
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Show the AI chat', defaultValue: false },
        { name: 'launcherLabel', type: 'text', localized: true, admin: { ...whenChatOn, description: 'Text on the floating button' } },
        { name: 'greeting', type: 'text', localized: true, admin: { ...whenChatOn, description: 'First message visitors see' } },
        {
          name: 'instructions',
          type: 'textarea',
          localized: true,
          admin: { ...whenChatOn, description: 'Tone and rules for the assistant, added to its standard prompt' },
        },
        {
          name: 'handoffToWhatsApp',
          type: 'checkbox',
          defaultValue: true,
          label: 'Offer to continue on WhatsApp (Brand number)',
          admin: whenChatOn,
        },
        {
          name: 'captureLead',
          type: 'checkbox',
          defaultValue: true,
          label: 'Ask for name and phone, and file a lead',
          admin: whenChatOn,
        },
      ],
    },
  ],
})
