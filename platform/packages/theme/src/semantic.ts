import { buildPalettes, contrast, STEPS, swatch, type Palettes, type Step, type Swatch } from './palette'
import type { ThemeTokens } from './tokens'

export const SEMANTIC_KEYS = [
  'bg',
  'surface',
  'surface-raised',
  'fg',
  'fg-muted',
  'border',
  'border-strong',
  'primary',
  'primary-hover',
  'on-primary',
  'primary-soft',
  'on-primary-soft',
  'accent',
  'on-accent',
  'action',
  'action-hover',
  'on-action',
  'hull',
  'on-hull',
  'on-hull-muted',
  'mark',
  'ring',
  'danger',
  'success',
] as const
export type SemanticKey = (typeof SEMANTIC_KEYS)[number]
export type Semantic = Record<SemanticKey, Swatch>

type Pair = { fg: SemanticKey; bg: SemanticKey; min: number; label: string }

/** Pairs that must stay readable whatever the tenant picks. */
export const CONTRAST_RULES: Pair[] = [
  { fg: 'fg', bg: 'bg', min: 7, label: 'Body text on page' },
  { fg: 'fg-muted', bg: 'bg', min: 4.5, label: 'Secondary text on page' },
  { fg: 'fg-muted', bg: 'surface', min: 4.5, label: 'Secondary text on cards' },
  { fg: 'on-primary', bg: 'primary', min: 4.5, label: 'Button label on primary' },
  { fg: 'on-primary-soft', bg: 'primary-soft', min: 4.5, label: 'Text on tinted panels' },
  { fg: 'on-accent', bg: 'accent', min: 4.5, label: 'Label on accent' },
  { fg: 'on-action', bg: 'action', min: 4.5, label: 'Label on action buttons' },
  { fg: 'on-hull', bg: 'hull', min: 7, label: 'Text on painted sections' },
  { fg: 'on-hull-muted', bg: 'hull', min: 4.5, label: 'Secondary text on painted sections' },
  { fg: 'mark', bg: 'hull', min: 3, label: 'Marks on painted sections' },
  { fg: 'primary', bg: 'bg', min: 3, label: 'Primary as link/icon on page' },
  { fg: 'ring', bg: 'bg', min: 3, label: 'Focus ring visibility' },
]

const WHITE = swatch({ l: 1, c: 0, h: 0 })

/** Pick the step of `ramp` nearest `preferred` that reaches `min` against `against`. */
function nearestPassing(ramp: Palettes['brand'], preferred: Step, against: Swatch, min: number): Swatch {
  const start = STEPS.indexOf(preferred)
  for (let d = 0; d < STEPS.length; d++) {
    for (const i of [start + d, start - d]) {
      const step = STEPS[i]
      if (step !== undefined && contrast(ramp[step], against) >= min) return ramp[step]
    }
  }
  return ramp[preferred]
}

/**
 * Nearest step to `preferred` that works as a filled colour: it reaches
 * `minOnBg` against the page and some text colour reaches 4.5 on it.
 */
function nearestFill(
  ramp: Palettes['brand'],
  preferred: Step,
  bg: Swatch,
  minOnBg: number,
  light: Swatch,
  dark: Swatch,
): Swatch {
  const start = STEPS.indexOf(preferred)
  for (let d = 0; d < STEPS.length; d++) {
    for (const i of [start + d, start - d]) {
      const step = STEPS[i]
      if (step === undefined) continue
      const fill = ramp[step]
      if (contrast(fill, bg) >= minOnBg && contrast(onColor(fill, light, dark), fill) >= 4.5) return fill
    }
  }
  return ramp[preferred]
}

/** Choose the more readable of light/dark text for a filled background. */
function onColor(bg: Swatch, light: Swatch, dark: Swatch): Swatch {
  return contrast(light, bg) >= contrast(dark, bg) ? light : dark
}

export function buildSemantic(tokens: ThemeTokens, palettes: Palettes = buildPalettes(tokens)): Semantic {
  const { brand, accent, action, neutral } = palettes
  const dark = tokens.mode === 'dark'

  const bg = dark ? neutral[950] : swatch({ ...neutral[50].oklch, l: 0.99 })
  const surface = dark ? neutral[900] : WHITE
  const lightText = swatch({ ...neutral[50].oklch, l: 0.985 })
  const darkText = neutral[950]

  const primary = nearestFill(brand, dark ? 400 : 600, bg, 3, lightText, darkText)
  const accentColor = nearestFill(accent, dark ? 400 : 500, bg, 1, lightText, darkText)
  const primarySoft = dark ? brand[900] : brand[100]
  const actionColor = nearestFill(action, 600, bg, 3, lightText, darkText)
  // The painted ground of drenched sections: a deep brand shade in both modes.
  const hull = brand[800]

  return {
    bg,
    surface,
    'surface-raised': dark ? neutral[800] : neutral[50],
    fg: dark ? lightText : darkText,
    'fg-muted': nearestPassing(neutral, dark ? 300 : 600, surface, 4.5),
    border: dark ? neutral[800] : neutral[200],
    'border-strong': dark ? neutral[600] : neutral[400],
    primary,
    'primary-hover': brand[dark ? 300 : 700],
    'on-primary': onColor(primary, lightText, darkText),
    'primary-soft': primarySoft,
    'on-primary-soft': nearestPassing(brand, dark ? 100 : 900, primarySoft, 4.5),
    accent: accentColor,
    'on-accent': onColor(accentColor, lightText, darkText),
    ring: nearestPassing(brand, dark ? 300 : 500, bg, 3),
    action: actionColor,
    'action-hover': action[700],
    'on-action': onColor(actionColor, lightText, darkText),
    hull,
    'on-hull': lightText,
    'on-hull-muted': nearestPassing(brand, 200, hull, 4.5),
    mark: nearestPassing(accent, 400, hull, 3),
    danger: swatch({ l: dark ? 0.7 : 0.55, c: 0.18, h: 27 }),
    success: swatch({ l: dark ? 0.72 : 0.52, c: 0.13, h: 150 }),
  }
}

export type ContrastIssue = Pair & { ratio: number }

export function checkContrast(semantic: Semantic): ContrastIssue[] {
  return CONTRAST_RULES.map((r) => ({ ...r, ratio: contrast(semantic[r.fg], semantic[r.bg]) })).filter(
    (r) => r.ratio < r.min,
  )
}
