import { describe, expect, it } from 'vitest'
import {
  compileTheme,
  contrastRatio,
  DEFAULT_TOKENS,
  hexToRgb,
  normalizeTokens,
  oklchToRgb,
  PRESETS,
  rgbToHex,
  rgbToOklch,
  STEPS,
  buildRamp,
} from './index'

describe('color math', () => {
  it('round-trips hex through OKLCH', () => {
    for (const hex of ['#1d4ed8', '#c2410c', '#0f766e', '#777777']) {
      expect(rgbToHex(oklchToRgb(rgbToOklch(hexToRgb(hex))))).toBe(hex)
    }
  })

  it('matches the WCAG reference ratio for black on white', () => {
    expect(contrastRatio(hexToRgb('#000000'), hexToRgb('#ffffff'))).toBeCloseTo(21, 5)
  })
})

describe('ramps', () => {
  it('produce 11 steps of strictly decreasing lightness', () => {
    const ramp = buildRamp({ hue: 140, chroma: 0.3 })
    const ls = STEPS.map((s) => ramp[s].oklch.l)
    expect(ls).toHaveLength(11)
    ls.slice(1).forEach((l, i) => expect(l).toBeLessThan(ls[i]!))
  })

  it('gamut-map extreme chroma instead of emitting invalid colours', () => {
    const ramp = buildRamp({ hue: 140, chroma: 0.37 })
    for (const s of STEPS) expect(ramp[s].hex).toMatch(/^#[0-9a-f]{6}$/)
  })
})

describe('normalizeTokens', () => {
  it('repairs out-of-range and unknown values', () => {
    const t = normalizeTokens({
      brand: { hue: -30, chroma: 2 },
      radius: 'blob' as never,
      fontPairing: 'comic' as never,
    })
    expect(t.brand).toEqual({ hue: 330, chroma: 0.37 })
    expect(t.radius).toBe('soft')
    expect(t.fontPairing).toBe('plex')
    expect(t.action).toEqual(DEFAULT_TOKENS.action)
  })
})

describe('contrast guard', () => {
  const sweep = [0, 30, 60, 90, 120, 180, 220, 260, 300, 340]

  it.each(['light', 'dark'] as const)('keeps every rule passing across hues in %s mode', (mode) => {
    for (const hue of sweep) {
      for (const chroma of [0.02, 0.12, 0.25]) {
        const theme = compileTheme({
          ...DEFAULT_TOKENS,
          mode,
          brand: { hue, chroma },
          accent: { hue: (hue + 150) % 360, chroma },
          action: { hue: (hue + 200) % 360, chroma: Math.max(chroma, 0.1) },
        })
        expect(theme.issues, `hue ${hue} chroma ${chroma}`).toEqual([])
      }
    }
  })

  it('compiles every preset cleanly', () => {
    for (const p of Object.values(PRESETS)) expect(compileTheme(p.tokens).issues).toEqual([])
  })
})

describe('filtered light preset', () => {
  it('compiles a warm limewash ground with deep teal actions and no contrast issues', () => {
    const theme = compileTheme(PRESETS.filteredLight!.tokens)
    expect(theme.issues).toEqual([])
    const { r, b } = hexToRgb(theme.semantic.bg.hex)
    expect(r).toBeGreaterThan(b) // warm, not grey
    expect(theme.fontHref).toContain('family=Gloock:wght@400')
    expect(theme.declarations).toContain('--font-body-arabic: "Hanken Grotesk", "Noto Sans Arabic"')
  })
})

describe('private collection preset', () => {
  it('pairs the catalogue serif with a quiet sans in both scripts', () => {
    const theme = compileTheme(PRESETS.privateCollection!.tokens)
    expect(theme.issues).toEqual([])
    expect(theme.fontHref).toContain('Bodoni+Moda')
    expect(theme.fontHref).toContain('Noto+Naskh+Arabic')
    expect(theme.declarations).toContain('--color-mark-ink:')
    expect(theme.declarations).toContain('--color-deep:')
  })
})

describe('painted hull preset', () => {
  it('loads Kufi, Readex and stencil figures together', () => {
    const theme = compileTheme(PRESETS.paintedHull!.tokens)
    expect(theme.fontHref).toContain('Reem+Kufi')
    expect(theme.fontHref).toContain('Big+Shoulders+Stencil+Text')
    expect(theme.declarations).toContain('--font-numerals: "Big Shoulders Stencil Text"')
    expect(theme.declarations).toContain('--color-action:')
  })
})

describe('css output', () => {
  it('emits ramps, semantic tokens, and paired fonts', () => {
    const theme = compileTheme(DEFAULT_TOKENS)
    expect(theme.declarations).toContain('--brand-500: oklch(')
    expect(theme.declarations).toContain('--color-on-primary:')
    expect(theme.declarations).toContain('"IBM Plex Sans Arabic"')
    // Latin faces lead the Arabic stacks so names and figures keep their voice.
    expect(theme.declarations).toMatch(/--font-display-arabic: "IBM Plex Serif", "Noto Naskh Arabic"/)
    expect(theme.fontHref).toContain('family=IBM+Plex+Sans+Arabic:wght@400;500;600')
  })
})

describe('surface modes', () => {
  it('compiles both schemes, with the tenant mode as the default', () => {
    const theme = compileTheme(PRESETS.laMaison!.tokens)
    expect(theme.schemes.light.semantic.bg.hex).toBe(theme.semantic.bg.hex)
    expect(theme.schemes.dark.semantic.bg.oklch.l).toBeLessThan(0.3)
    expect(theme.declarations).toContain('color-scheme: light;')
  })

  it('keeps every preset readable in both modes', () => {
    for (const { tokens } of Object.values(PRESETS)) {
      for (const mode of ['light', 'dark'] as const) {
        const issues = compileTheme({ ...tokens, mode }).issues
        expect(issues.map((i) => `${tokens.fontPairing}/${mode}: ${i.label} ${i.ratio.toFixed(2)}`)).toEqual([])
      }
    }
  })
})
