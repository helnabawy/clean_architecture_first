import { describe, expect, it } from 'vitest'

import { embedURL } from './embed'

describe('video embeds', () => {
  it('turns any YouTube share link into a framable player, keeping the start time', () => {
    const player = 'https://www.youtube-nocookie.com/embed/bsA2l6U95NU?rel=0'
    expect(embedURL('https://www.youtube.com/watch?v=bsA2l6U95NU&t=92s')).toBe(`${player}&start=92`)
    expect(embedURL('https://youtu.be/bsA2l6U95NU?t=1m32s')).toBe(`${player}&start=92`)
    expect(embedURL('https://www.youtube.com/shorts/bsA2l6U95NU')).toBe(player)
    expect(embedURL('https://m.youtube.com/watch?v=bsA2l6U95NU')).toBe(player)
    expect(embedURL('https://www.youtube.com/embed/bsA2l6U95NU?start=30')).toBe(`${player}&start=30`)
  })

  it('handles Vimeo, including unlisted links', () => {
    expect(embedURL('https://vimeo.com/76979871')).toBe('https://player.vimeo.com/video/76979871')
    expect(embedURL('https://vimeo.com/76979871/abc123')).toBe('https://player.vimeo.com/video/76979871?h=abc123')
  })

  it('refuses links it cannot play', () => {
    expect(embedURL('https://example.com/watch?v=bsA2l6U95NU')).toBeNull()
    expect(embedURL('https://www.youtube.com/channel/UC123')).toBeNull()
    expect(embedURL('not a url')).toBeNull()
    expect(embedURL('')).toBeNull()
  })
})
