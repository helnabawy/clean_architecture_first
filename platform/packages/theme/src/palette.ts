import { contrastRatio, formatOklch, oklchToRgb, rgbToHex, toGamut, type Oklch } from './color'
import type { ColorSeed, ThemeTokens } from './tokens'

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export type Step = (typeof STEPS)[number]

// Perceptual lightness ladder shared by every ramp so steps line up across hues.
const LIGHTNESS: Record<Step, number> = {
  50: 0.975,
  100: 0.945,
  200: 0.89,
  300: 0.815,
  400: 0.72,
  500: 0.63,
  600: 0.545,
  700: 0.465,
  800: 0.385,
  900: 0.305,
  950: 0.225,
}

// Chroma falls off at the extremes so tints stay airy and shades stay deep.
const CHROMA_SCALE: Record<Step, number> = {
  50: 0.12,
  100: 0.22,
  200: 0.4,
  300: 0.62,
  400: 0.85,
  500: 1,
  600: 1,
  700: 0.92,
  800: 0.8,
  900: 0.66,
  950: 0.52,
}

export type Swatch = { oklch: Oklch; css: string; hex: string }
export type Ramp = Record<Step, Swatch>

export function swatch(color: Oklch): Swatch {
  const mapped = toGamut(color)
  return { oklch: mapped, css: formatOklch(mapped), hex: rgbToHex(oklchToRgb(mapped)) }
}

export function buildRamp(seed: ColorSeed, scale: Record<Step, number> = CHROMA_SCALE): Ramp {
  const ramp = {} as Ramp
  for (const step of STEPS) {
    ramp[step] = swatch({ l: LIGHTNESS[step], c: seed.chroma * scale[step], h: seed.hue })
  }
  return ramp
}

// Neutrals keep their tint at the light end, so a warm ground stays warm.
const NEUTRAL_SCALE = Object.fromEntries(STEPS.map((s) => [s, s <= 100 ? 0.8 : 1])) as Record<Step, number>

export type Palettes = { brand: Ramp; accent: Ramp; action: Ramp; neutral: Ramp }

export function buildPalettes(tokens: ThemeTokens): Palettes {
  return {
    brand: buildRamp(tokens.brand),
    accent: buildRamp(tokens.accent),
    action: buildRamp(tokens.action),
    // Neutrals borrow the neutral hue (default: the brand hue) at a low chroma so greys feel related.
    neutral: buildRamp({ hue: tokens.neutralHue ?? tokens.brand.hue, chroma: 0.004 + tokens.neutralTint * 0.03 }, NEUTRAL_SCALE),
  }
}

export const contrast = (a: Swatch, b: Swatch) => contrastRatio(oklchToRgb(a.oklch), oklchToRgb(b.oklch))
