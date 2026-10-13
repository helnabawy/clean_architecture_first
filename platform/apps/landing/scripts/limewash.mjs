/**
 * Generates public/limewash.png: a seamless, very low-contrast mottled tile that
 * sits over the theme's ground colour (the colour itself stays a token; only the
 * alpha texture is baked). Deterministic: same seed, same file.
 *   node scripts/limewash.mjs
 */
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import path from 'path'

const require = createRequire(import.meta.url)
const sharp = require('sharp')

const N = 256
let seed = 20261013
const rand = () => {
  // mulberry32
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

let field = Float32Array.from({ length: N * N }, rand)

// Separable box blur with wrap-around, so the tile repeats without seams.
function blur(src, radius) {
  const tmp = new Float32Array(N * N)
  const out = new Float32Array(N * N)
  const w = 2 * radius + 1
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let sum = 0
      for (let k = -radius; k <= radius; k++) sum += src[y * N + ((x + k + N) % N)]
      tmp[y * N + x] = sum / w
    }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let sum = 0
      for (let k = -radius; k <= radius; k++) sum += tmp[((y + k + N) % N) * N + x]
      out[y * N + x] = sum / w
    }
  return out
}

const coarse = blur(blur(blur(field, 14), 14), 10) // trowel-scale mottling
const fine = blur(field, 1) // plaster grain
const norm = (a) => {
  const min = Math.min(...a)
  const max = Math.max(...a)
  return a.map((v) => (v - min) / (max - min || 1))
}
const c = norm(coarse)
const f = norm(fine)

const rgba = Buffer.alloc(N * N * 4)
for (let i = 0; i < N * N; i++) {
  const v = 0.75 * c[i] + 0.25 * f[i]
  rgba[i * 4] = 70 // warm umber, so it tints rather than greys the ground
  rgba[i * 4 + 1] = 52
  rgba[i * 4 + 2] = 30
  rgba[i * 4 + 3] = Math.round((0.005 + v * 0.025) * 255) // 0.5%..3% alpha
}

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/limewash.png')
await sharp(rgba, { raw: { width: N, height: N, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out)
console.log('wrote', out)
