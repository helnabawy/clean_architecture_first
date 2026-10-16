import { buildPalettes, STEPS } from './palette'
import { buildSemantic, checkContrast, type ContrastIssue, type Semantic } from './semantic'
import { getFontPairing, normalizeTokens, type FontPairing, type SurfaceMode, type ThemeTokens } from './tokens'

const RADIUS = {
  sharp: { sm: '2px', md: '3px', lg: '4px', pill: '4px' },
  soft: { sm: '6px', md: '10px', lg: '16px', pill: '999px' },
  round: { sm: '10px', md: '18px', lg: '28px', pill: '999px' },
} as const

/** Multiplier on the spacing scale; blocks use calc(var(--space-n) * var(--density)). */
const DENSITY = { compact: 0.85, comfortable: 1, airy: 1.2 } as const

export type CompiledTheme = {
  tokens: ThemeTokens
  semantic: Semantic
  issues: ContrastIssue[]
  fonts: FontPairing
  /** Declarations without a selector, e.g. "--color-bg: oklch(...);" */
  declarations: string
  /**
   * The colour-scheme and semantic colours for each surface mode. Ramps and
   * everything else are mode-independent, so swapping one of these over
   * `declarations` is all a light/dark switch needs.
   */
  schemes: Record<SurfaceMode, { semantic: Semantic; declarations: string }>
  /** Google Fonts stylesheet URL covering both scripts. */
  fontHref: string
}

const quote = (f: string) => `"${f}"`

export function fontHref(p: FontPairing): string {
  const faces = new Map<string, Set<number>>()
  for (const face of [p.display.latin, p.display.arabic, p.body.latin, p.body.arabic, ...(p.numerals ? [p.numerals] : [])]) {
    const set = faces.get(face.family) ?? new Set<number>()
    face.weights.forEach((w) => set.add(w))
    faces.set(face.family, set)
  }
  const families = [...faces]
    .map(([family, w]) => `family=${family.replace(/ /g, '+')}:wght@${[...w].sort((a, b) => a - b).join(';')}`)
    .join('&')
  return `https://fonts.googleapis.com/css2?${families}&display=swap`
}

export function compileTheme(input: Partial<ThemeTokens> | null | undefined): CompiledTheme {
  const tokens = normalizeTokens(input)
  const palettes = buildPalettes(tokens)
  const semantic = buildSemantic(tokens, palettes)
  const fonts = getFontPairing(tokens.fontPairing)
  const radius = RADIUS[tokens.radius]
  /* The display stack falls back within its own class: a pairing built on a sans
     would otherwise flash a system serif before its webfont arrives. */
  const generic = fonts.display.generic ?? 'serif'
  const displayFallback = generic === 'sans-serif' ? 'ui-sans-serif, system-ui, sans-serif' : 'ui-serif, Georgia, serif'

  const scheme = (mode: SurfaceMode) => {
    const s = mode === tokens.mode ? semantic : buildSemantic({ ...tokens, mode }, palettes)
    const lines = [`color-scheme: ${mode};`, ...Object.entries(s).map(([key, sw]) => `--color-${key}: ${sw.css};`)]
    return { semantic: s, declarations: lines.join('\n') }
  }
  const schemes = { light: scheme('light'), dark: scheme('dark') }

  const lines: string[] = [schemes[tokens.mode].declarations]
  for (const [name, ramp] of Object.entries(palettes)) {
    for (const step of STEPS) lines.push(`--${name}-${step}: ${ramp[step].css};`)
  }
  lines.push(
    `--radius-sm: ${radius.sm};`,
    `--radius-md: ${radius.md};`,
    `--radius-lg: ${radius.lg};`,
    `--radius-pill: ${radius.pill};`,
    `--density: ${DENSITY[tokens.density]};`,
    `--button-style: ${tokens.buttonStyle};`,
    `--font-display-latin: ${quote(fonts.display.latin.family)}, ${displayFallback};`,
    // Latin faces first so Latin runs inside Arabic pages (names, figures) keep the catalogue voice;
    // Arabic glyphs fall through to the paired Arabic face.
    `--font-display-arabic: ${quote(fonts.display.latin.family)}, ${quote(fonts.display.arabic.family)}, ${quote(fonts.body.arabic.family)}, ${generic};`,
    `--font-body-latin: ${quote(fonts.body.latin.family)}, ui-sans-serif, system-ui, sans-serif;`,
    `--font-display-arabic-only: ${quote(fonts.display.arabic.family)}, ${quote(fonts.body.arabic.family)}, ${generic};`,
    `--font-body-arabic: ${quote(fonts.body.latin.family)}, ${quote(fonts.body.arabic.family)}, ui-sans-serif, system-ui, sans-serif;`,
    `--font-numerals: ${fonts.numerals ? `${quote(fonts.numerals.family)}, ` : ''}${quote(fonts.body.latin.family)}, ui-sans-serif, sans-serif;`,
  )

  return {
    tokens,
    semantic,
    issues: checkContrast(semantic),
    fonts,
    declarations: lines.join('\n'),
    schemes,
    fontHref: fontHref(fonts),
  }
}

/**
 * Full stylesheet for a tenant. `:lang(ar)` switches both font stacks so the
 * same components render Arabic in its paired face.
 */
export function themeToCss(theme: CompiledTheme, selector = ':root'): string {
  return `${selector}{\n${theme.declarations}\n--font-display: var(--font-display-latin);\n--font-body: var(--font-body-latin);\n}
${selector}:lang(ar),${selector} :lang(ar){--font-display: var(--font-display-arabic);--font-body: var(--font-body-arabic);}`
}

/**
 * The tenant stylesheet with both surface modes. With no choice made the page
 * follows the visitor's system preference, falling back to the tenant's own
 * mode; `data-theme="light"|"dark"` on the root element pins one.
 */
export function themeToSwitchableCss(theme: CompiledTheme, selector = ':root'): string {
  const other: SurfaceMode = theme.tokens.mode === 'dark' ? 'light' : 'dark'
  return `${themeToCss(theme, selector)}
@media (prefers-color-scheme: ${other}){${selector}:not([data-theme]){${theme.schemes[other].declarations}}}
${selector}[data-theme="light"]{${theme.schemes.light.declarations}}
${selector}[data-theme="dark"]{${theme.schemes.dark.declarations}}`
}
