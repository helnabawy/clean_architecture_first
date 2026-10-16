'use client'

import { useSyncExternalStore } from 'react'
import { MoonIcon, SunIcon } from './icons'

type Mode = 'light' | 'dark'

const KEY = 'theme'
const CHANGE = 'themechange'
const DARK = '(prefers-color-scheme: dark)'

/**
 * Runs in <head> before first paint, so a pinned theme never flashes the
 * other one. Kept as a string: it executes before React does.
 */
export const themeScript = `(function(){try{var m=localStorage.getItem('${KEY}');if(m==='light'||m==='dark'){document.documentElement.dataset.theme=m;document.querySelectorAll('meta[name="theme-color"][data-scheme]').forEach(function(t){t.media=t.dataset.scheme===m?'all':'not all'})}}catch(e){}})()`

/**
 * Emits themeScript into <head>. It only needs to run from the server HTML;
 * when React builds the element in the browser (a remount, e.g. in the CMS
 * live preview) it would never execute and React warns, so on the client it
 * is marked as an inert data block instead.
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === 'undefined' ? undefined : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  )
}

function current(): Mode {
  const pinned = document.documentElement.dataset.theme
  if (pinned === 'light' || pinned === 'dark') return pinned
  return matchMedia(DARK).matches ? 'dark' : 'light'
}

function subscribe(onChange: () => void) {
  const mq = matchMedia(DARK)
  mq.addEventListener('change', onChange)
  window.addEventListener(CHANGE, onChange)
  return () => {
    mq.removeEventListener('change', onChange)
    window.removeEventListener(CHANGE, onChange)
  }
}

function pin(mode: Mode) {
  document.documentElement.dataset.theme = mode
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"][data-scheme]')) {
    meta.media = meta.dataset.scheme === mode ? 'all' : 'not all'
  }
  try {
    localStorage.setItem(KEY, mode)
  } catch {}
  window.dispatchEvent(new Event(CHANGE))
}

/**
 * Flips between the tenant's light and dark schemes. Until the visitor picks
 * one, the page follows their system preference. Which icon shows is decided
 * in CSS (`.on-light` / `.on-dark`) from the same rules that pick the colours, so it is right on first paint.
 */
export function ThemeToggle({ labels }: { labels: { theme: string; toDark: string; toLight: string } }) {
  const mode = useSyncExternalStore(subscribe, current, () => null)
  const label = mode === null ? labels.theme : mode === 'dark' ? labels.toLight : labels.toDark

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => pin(current() === 'dark' ? 'light' : 'dark')}
    >
      <MoonIcon className="on-light" />
      <SunIcon className="on-dark" />
    </button>
  )
}
