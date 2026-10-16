/**
 * Turns the link an editor copies from YouTube or Vimeo into the player URL an
 * iframe can show. A plain `watch?v=` page refuses to be framed, so the editor
 * can paste any share form (watch, youtu.be, shorts, live, embed) and a start
 * time (`t=92s`, `t=1m32s`, `start=92`) carries over. Unknown links return null.
 */
export function embedURL(input: string | null | undefined): string | null {
  if (!input) return null
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, '')
  const parts = url.pathname.split('/').filter(Boolean)

  let youtube: string | null = null
  if (host === 'youtu.be') youtube = parts[0] ?? null
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    if (parts[0] === 'watch') youtube = url.searchParams.get('v')
    else if (['embed', 'shorts', 'live', 'v'].includes(parts[0] ?? '')) youtube = parts[1] ?? null
  }
  if (youtube) {
    if (!/^[\w-]{11}$/.test(youtube)) return null
    const start = seconds(url.searchParams.get('t') ?? url.searchParams.get('start') ?? url.hash.replace(/^#t=/, ''))
    const player = new URL(`https://www.youtube-nocookie.com/embed/${youtube}`)
    player.searchParams.set('rel', '0')
    if (start) player.searchParams.set('start', String(start))
    return player.toString()
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parts.find((p) => /^\d+$/.test(p))
    if (!id) return null
    const player = new URL(`https://player.vimeo.com/video/${id}`)
    // Unlisted videos carry a hash after the id: vimeo.com/123/abcdef or ?h=abcdef.
    const hash = url.searchParams.get('h') ?? parts[parts.indexOf(id) + 1]
    if (hash && /^[\da-f]+$/i.test(hash)) player.searchParams.set('h', hash)
    const start = seconds(url.hash.replace(/^#t=/, ''))
    return player.toString() + (start ? `#t=${start}s` : '')
  }
  return null
}

/** "92", "92s", "1m32s", "1h2m3s" → seconds. */
function seconds(t: string | null): number {
  if (!t) return 0
  if (/^\d+$/.test(t)) return Number(t)
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t)
  if (!m) return 0
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0)
}
