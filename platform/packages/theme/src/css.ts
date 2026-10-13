import { buildPalettes, STEPS } from './palette'
import { buildSemantic, checkContrast, type ContrastIssue, type Semantic } from './semantic'
import { getFontPairing, normalizeTokens, type FontPairing, type ThemeTokens } from './tokens'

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

  const lines: string[] = [`color-scheme: ${tokens.mode};`]
  for (const [name, ramp] of Object.entries(palettes)) {
    for (const step of STEPS) lines.push(`--${name}-${step}: ${ramp[step].css};`)
  }
  for (const [key, sw] of Object.entries(semantic)) lines.push(`--color-${key}: ${sw.css};`)
  lines.push(
    `--radius-sm: ${radius.sm};`,
    `--radius-md: ${radius.md};`,
    `--radius-lg: ${radius.lg};`,
    `--radius-pill: ${radius.pill};`,
    `--density: ${DENSITY[tokens.density]};`,
    `--button-style: ${tokens.buttonStyle};`,
    `--font-display-latin: ${quote(fonts.display.latin.family)}, ui-serif, Georgia, serif;`,
    // Latin faces first so Latin runs inside Arabic pages (names, figures) keep the catalogue voice;
    // Arabic glyphs fall through to the paired Arabic face.
    `--font-display-arabic: ${quote(fonts.display.latin.family)}, ${quote(fonts.display.arabic.family)}, ${quote(fonts.body.arabic.family)}, serif;`,
    `--font-body-latin: ${quote(fonts.body.latin.family)}, ui-sans-serif, system-ui, sans-serif;`,
    `--font-display-arabic-only: ${quote(fonts.display.arabic.family)}, ${quote(fonts.body.arabic.family)}, serif;`,
    `--font-body-arabic: ${quote(fonts.body.latin.family)}, ${quote(fonts.body.arabic.family)}, ui-sans-serif, system-ui, sans-serif;`,
    `--font-numerals: ${fonts.numerals ? `${quote(fonts.numerals.family)}, ` : ''}${quote(fonts.body.latin.family)}, ui-sans-serif, sans-serif;`,
  )

  return {
    tokens,
    semantic,
    issues: checkContrast(semantic),
    fonts,
    declarations: lines.join('\n'),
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
