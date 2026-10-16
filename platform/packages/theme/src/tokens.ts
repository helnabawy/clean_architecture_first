/**
 * The editable identity of a tenant. This is the exact shape stored by the
 * CMS "themes" collection and edited in Theme Studio; everything else
 * (ramps, semantic colours, CSS) is derived from it.
 */

export type ColorSeed = {
  /** OKLCH hue, 0–360 */
  hue: number
  /** OKLCH chroma at the ramp's 500 step, 0–0.37 */
  chroma: number
}

export type Radius = 'sharp' | 'soft' | 'round'
export type Density = 'compact' | 'comfortable' | 'airy'
export type SurfaceMode = 'light' | 'dark'
export type ButtonStyle = 'solid' | 'outline' | 'underline'

export type ThemeTokens = {
  brand: ColorSeed
  accent: ColorSeed
  /** Reserved for primary actions (advisor, WhatsApp, submit) and nothing else */
  action: ColorSeed
  /** How much colour tints the neutrals: 0 = pure grey, 1 = strongly tinted */
  neutralTint: number
  /** Hue of the neutrals and the page ground; defaults to the brand hue. A warm hue gives limewash and sand. */
  neutralHue?: number
  mode: SurfaceMode
  radius: Radius
  density: Density
  buttonStyle: ButtonStyle
  fontPairing: FontPairingId
}

export type FontFace = { family: string; weights: number[] }

export type FontPairing = {
  id: string
  label: string
  /**
   * `generic` is the CSS generic family the display stack falls back to before
   * the webfont loads. It follows the chosen face: a pairing built on a sans
   * must not flash a system serif on the way in.
   */
  display: { latin: FontFace; arabic: FontFace; generic?: 'serif' | 'sans-serif' }
  body: { latin: FontFace; arabic: FontFace }
  /** Optional face for figures (prices, sizes, permit numbers); falls back to body */
  numerals?: FontFace
}

/**
 * Curated pairings. Every entry has a matched Arabic face so RTL pages keep
 * the same voice instead of falling back to a system font.
 */
export const FONT_PAIRINGS = [
  {
    id: 'filtered',
    label: 'Filtered: fine display serif with a clear grotesk',
    display: {
      latin: { family: 'Gloock', weights: [400] },
      arabic: { family: 'Noto Naskh Arabic', weights: [500, 600] },
    },
    body: {
      latin: { family: 'Hanken Grotesk', weights: [400, 500, 600] },
      arabic: { family: 'Noto Sans Arabic', weights: [400, 500, 600] },
    },
  },
  {
    id: 'maison',
    label: 'Maison: one geometric sans, light to bold',
    display: {
      latin: { family: 'Poppins', weights: [300, 400, 500, 600, 700] },
      arabic: { family: 'Noto Kufi Arabic', weights: [300, 400, 500, 600, 700] },
      generic: 'sans-serif',
    },
    body: {
      latin: { family: 'Poppins', weights: [300, 400, 500, 600, 700] },
      arabic: { family: 'Noto Sans Arabic', weights: [300, 400, 500, 600, 700] },
    },
  },
  {
    id: 'collection',
    label: 'Collection: catalogue serif with a quiet sans',
    display: {
      latin: { family: 'Bodoni Moda', weights: [500, 600] },
      arabic: { family: 'Noto Naskh Arabic', weights: [500, 600] },
    },
    body: {
      latin: { family: 'Figtree', weights: [400, 500, 600] },
      arabic: { family: 'Noto Sans Arabic', weights: [400, 500, 600] },
    },
  },
  {
    id: 'hull',
    label: 'Hull: signwritten Kufi with stencil figures',
    display: {
      latin: { family: 'Reem Kufi', weights: [500, 700] },
      arabic: { family: 'Reem Kufi', weights: [500, 700] },
      generic: 'sans-serif',
    },
    body: {
      latin: { family: 'Readex Pro', weights: [300, 400, 500, 600] },
      arabic: { family: 'Readex Pro', weights: [300, 400, 500, 600] },
    },
    numerals: { family: 'Big Shoulders Stencil Text', weights: [600, 800] },
  },
  {
    id: 'plex',
    label: 'Plex: engineered, calm',
    display: {
      latin: { family: 'IBM Plex Serif', weights: [400, 600] },
      arabic: { family: 'Noto Naskh Arabic', weights: [500, 700] },
    },
    body: {
      latin: { family: 'IBM Plex Sans', weights: [400, 500, 600] },
      arabic: { family: 'IBM Plex Sans Arabic', weights: [400, 500, 600] },
    },
  },
  {
    id: 'readex',
    label: 'Readex: contemporary, geometric',
    display: {
      latin: { family: 'Readex Pro', weights: [500, 700] },
      arabic: { family: 'Readex Pro', weights: [500, 700] },
      generic: 'sans-serif',
    },
    body: {
      latin: { family: 'Readex Pro', weights: [300, 400, 500] },
      arabic: { family: 'Readex Pro', weights: [300, 400, 500] },
    },
  },
  {
    id: 'classic',
    label: 'Classic: editorial serif',
    display: {
      latin: { family: 'Cormorant Garamond', weights: [500, 600] },
      arabic: { family: 'Amiri', weights: [400, 700] },
    },
    body: {
      latin: { family: 'Source Sans 3', weights: [400, 500, 600] },
      arabic: { family: 'Noto Sans Arabic', weights: [400, 500, 600] },
    },
  },
  {
    id: 'alexandria',
    label: 'Alexandria: bold, architectural',
    display: {
      latin: { family: 'Alexandria', weights: [600, 800] },
      arabic: { family: 'Alexandria', weights: [600, 800] },
      generic: 'sans-serif',
    },
    body: {
      latin: { family: 'Alexandria', weights: [300, 400, 500] },
      arabic: { family: 'Alexandria', weights: [300, 400, 500] },
    },
  },
] as const satisfies readonly FontPairing[]

export type FontPairingId = (typeof FONT_PAIRINGS)[number]['id']

export const getFontPairing = (id: string): FontPairing =>
  FONT_PAIRINGS.find((p) => p.id === id) ?? FONT_PAIRINGS.find((p) => p.id === 'plex')!

/** Neutral starting point. Each tenant's real identity is set in Theme Studio. */
export const DEFAULT_TOKENS: ThemeTokens = {
  brand: { hue: 215, chroma: 0.09 },
  accent: { hue: 65, chroma: 0.12 },
  action: { hue: 28, chroma: 0.17 },
  neutralTint: 0.25,
  mode: 'light',
  radius: 'soft',
  density: 'comfortable',
  buttonStyle: 'solid',
  fontPairing: 'plex',
}

export const PRESETS: Record<string, { label: string; tokens: ThemeTokens }> = {
  laMaison: {
    label: 'La Maison',
    tokens: {
      // Champagne gold (#c5ac77 lands on brand-400) carries the whole identity:
      // brand, accent and action share one hue so the page never shows a second colour.
      brand: { hue: 85, chroma: 0.09 },
      accent: { hue: 85, chroma: 0.09 },
      action: { hue: 85, chroma: 0.09 },
      neutralTint: 0.22,
      neutralHue: 95,
      mode: 'light',
      radius: 'round',
      density: 'comfortable',
      buttonStyle: 'solid',
      fontPairing: 'maison',
    },
  },
  filteredLight: {
    label: 'Filtered Light',
    tokens: {
      brand: { hue: 190, chroma: 0.055 },
      accent: { hue: 78, chroma: 0.05 },
      // Actions share the teal of the brand: one calm colour for every next step.
      action: { hue: 190, chroma: 0.06 },
      neutralTint: 0.55,
      neutralHue: 80,
      mode: 'light',
      radius: 'sharp',
      density: 'airy',
      buttonStyle: 'solid',
      fontPairing: 'filtered',
    },
  },
  privateCollection: {
    label: 'Private Collection',
    tokens: {
      brand: { hue: 255, chroma: 0.07 },
      accent: { hue: 70, chroma: 0.075 },
      // Actions share the navy of the brand: one calm colour for every next step.
      action: { hue: 255, chroma: 0.085 },
      neutralTint: 0.08,
      mode: 'light',
      radius: 'sharp',
      density: 'airy',
      buttonStyle: 'solid',
      fontPairing: 'collection',
    },
  },
  paintedHull: {
    label: 'Painted Hull',
    tokens: {
      brand: { hue: 200, chroma: 0.075 },
      accent: { hue: 75, chroma: 0.15 },
      action: { hue: 28, chroma: 0.17 },
      neutralTint: 0.3,
      mode: 'light',
      radius: 'sharp',
      density: 'comfortable',
      buttonStyle: 'solid',
      fontPairing: 'hull',
    },
  },
  coastal: {
    label: 'Coastal',
    tokens: { ...DEFAULT_TOKENS, brand: { hue: 220, chroma: 0.1 }, accent: { hue: 180, chroma: 0.09 } },
  },
  desertStone: {
    label: 'Desert Stone',
    tokens: {
      ...DEFAULT_TOKENS,
      brand: { hue: 45, chroma: 0.06 },
      accent: { hue: 30, chroma: 0.13 },
      neutralTint: 0.5,
      fontPairing: 'classic',
      radius: 'sharp',
    },
  },
  marinaNight: {
    label: 'Marina Night',
    tokens: {
      ...DEFAULT_TOKENS,
      mode: 'dark',
      brand: { hue: 250, chroma: 0.08 },
      accent: { hue: 85, chroma: 0.14 },
      fontPairing: 'alexandria',
    },
  },
}

/** Coerce untrusted input (CMS JSON, query params) into valid tokens. */
export function normalizeTokens(input: Partial<ThemeTokens> | null | undefined): ThemeTokens {
  const t = { ...DEFAULT_TOKENS, ...(input ?? {}) }
  const seed = (s: Partial<ColorSeed> | undefined, d: ColorSeed): ColorSeed => ({
    hue: ((Number(s?.hue ?? d.hue) % 360) + 360) % 360,
    chroma: Math.min(0.37, Math.max(0, Number(s?.chroma ?? d.chroma))),
  })
  return {
    brand: seed(t.brand, DEFAULT_TOKENS.brand),
    accent: seed(t.accent, DEFAULT_TOKENS.accent),
    action: seed(t.action, DEFAULT_TOKENS.action),
    neutralTint: Math.min(1, Math.max(0, Number(t.neutralTint))),
    ...(t.neutralHue == null ? {} : { neutralHue: ((Number(t.neutralHue) % 360) + 360) % 360 }),
    mode: t.mode === 'dark' ? 'dark' : 'light',
    radius: (['sharp', 'soft', 'round'] as const).includes(t.radius) ? t.radius : 'soft',
    density: (['compact', 'comfortable', 'airy'] as const).includes(t.density) ? t.density : 'comfortable',
    buttonStyle: (['solid', 'outline', 'underline'] as const).includes(t.buttonStyle) ? t.buttonStyle : 'solid',
    fontPairing: getFontPairing(t.fontPairing).id as FontPairingId,
  }
}
