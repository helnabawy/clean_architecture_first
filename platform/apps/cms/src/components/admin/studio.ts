import { buildRamp, compileTheme, PRESETS, type CompiledTheme } from '@platform/theme'
import type { Payload } from 'payload'

import { toTokens } from '@/collections/tenant-globals'

/**
 * The portal's colour map. Each sidebar group owns one calm hue, built on the
 * theme engine's own lightness ladder so it sits beside the tenant's gold at
 * the same weight. Pipeline stages borrow the same ramps.
 */
export const GROUP_HUES = {
  sales: { hue: 85, chroma: 0.1 },
  content: { hue: 180, chroma: 0.07 },
  people: { hue: 22, chroma: 0.085 },
  identity: { hue: 295, chroma: 0.08 },
  platform: { hue: 245, chroma: 0.065 },
  seo: { hue: 125, chroma: 0.075 },
} as const

export type Hue = keyof typeof GROUP_HUES | 'neutral'

/** Payload group label → hue key. Group labels are config strings, the same in every admin language. */
export const GROUP_OF: Record<string, Hue> = {
  Sales: 'sales',
  Content: 'content',
  People: 'people',
  'Site identity': 'identity',
  Platform: 'platform',
  SEO: 'seo',
}

export const LEAD_STAGES = ['new', 'contacted', 'qualified', 'viewing', 'negotiation', 'won', 'lost'] as const
export type LeadStage = (typeof LEAD_STAGES)[number]

/**
 * State colours, kept apart from the group hues so a status never reads as a
 * section: amber asks for attention, indigo steps deeper as a lead moves on,
 * green is closed and won, grey is closed and lost. Status pills also carry a
 * leading dot, which group chips never do.
 */
export const STATUS = {
  attention: { hue: 62, chroma: 0.12 },
  open: { hue: 268, chroma: 0.09 },
  done: { hue: 150, chroma: 0.1 },
} as const
export type Status = 'attention' | 'open-1' | 'open-2' | 'open-3' | 'open-4' | 'done' | 'closed'

export const STAGE_STATUS: Record<LeadStage, Status> = {
  new: 'attention',
  contacted: 'open-1',
  qualified: 'open-2',
  viewing: 'open-3',
  negotiation: 'open-4',
  won: 'done',
  lost: 'closed',
}

/**
 * `--grp-<key>` is the hue at full strength (chips, caps, indicators),
 * `-tint` a quiet ground for pills, `-ink` text that reads on that tint.
 */
export function groupHueCss(): string {
  const light: string[] = []
  const dark: string[] = []
  for (const [key, seed] of Object.entries(GROUP_HUES)) {
    const r = buildRamp(seed)
    light.push(`--grp-${key}: ${r[500].css};`, `--grp-${key}-tint: ${r[100].css};`, `--grp-${key}-ink: ${r[700].css};`)
    dark.push(`--grp-${key}: ${r[400].css};`, `--grp-${key}-tint: ${r[900].css};`, `--grp-${key}-ink: ${r[200].css};`)
  }
  light.push('--grp-neutral: var(--neutral-400);', '--grp-neutral-tint: var(--neutral-100);', '--grp-neutral-ink: var(--neutral-700);')
  dark.push('--grp-neutral: var(--neutral-500);', '--grp-neutral-tint: var(--neutral-800);', '--grp-neutral-ink: var(--neutral-200);')
  // Status: a quiet tint, readable ink, and a dot that carries the state's strength.
  const attention = buildRamp(STATUS.attention)
  const open = buildRamp(STATUS.open)
  const done = buildRamp(STATUS.done)
  const st = (key: string, tint: string, ink: string, dot: string) => `--st-${key}-tint:${tint};--st-${key}-ink:${ink};--st-${key}-dot:${dot};`
  light.push(
    st('attention', attention[100].css, attention[800].css, attention[500].css),
    st('open-1', open[100].css, open[800].css, open[300].css),
    st('open-2', open[100].css, open[800].css, open[400].css),
    st('open-3', open[100].css, open[800].css, open[500].css),
    st('open-4', open[100].css, open[800].css, open[700].css),
    st('done', done[100].css, done[800].css, done[500].css),
    st('closed', 'var(--neutral-100)', 'var(--neutral-700)', 'var(--neutral-400)'),
  )
  dark.push(
    st('attention', attention[900].css, attention[200].css, attention[400].css),
    st('open-1', open[900].css, open[200].css, open[700].css),
    st('open-2', open[900].css, open[200].css, open[500].css),
    st('open-3', open[900].css, open[200].css, open[400].css),
    st('open-4', open[900].css, open[200].css, open[300].css),
    st('done', done[900].css, done[200].css, done[400].css),
    st('closed', 'var(--neutral-800)', 'var(--neutral-300)', 'var(--neutral-500)'),
  )
  return `:root{${light.join('')}}html[data-theme='dark']{${dark.join('')}}`
}

/** The tenant the admin is scoped to, from the multi-tenant plugin's selector cookie. */
export function selectedTenant(cookieValue: string | undefined | null): string | null {
  return cookieValue && cookieValue !== 'undefined' ? decodeURIComponent(cookieValue) : null
}

const STUDIO_DEFAULT = compileTheme(PRESETS.laMaison!.tokens)

/**
 * The portal wears the selected tenant's theme when that tenant has
 * "Use brand colours in this portal" on, and the studio default otherwise
 * (no tenant selected, no theme yet, or the option switched off).
 */
export async function portalTheme(payload: Payload, tenant: string | null): Promise<CompiledTheme> {
  if (!tenant) return STUDIO_DEFAULT
  try {
    const { docs } = await payload.find({
      collection: 'themes',
      where: { tenant: { equals: tenant } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = docs[0]
    if (!doc || doc.portal?.applyToPortal === false) return STUDIO_DEFAULT
    const theme = compileTheme(toTokens(doc as unknown as Record<string, unknown>))
    return theme.issues.length ? STUDIO_DEFAULT : theme
  } catch {
    return STUDIO_DEFAULT
  }
}
