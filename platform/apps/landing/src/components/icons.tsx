/** One family: 24px grid, 1.75 stroke, round joins. */
const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function WhatsAppIcon() {
  return (
    <svg {...base}>
      <path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z" />
      <path d="M9.2 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6 0l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.9.4-2 .4-3.4-.3a9.6 9.6 0 0 1-3.9-3.9c-.7-1.4-.7-2.5-.3-3.4z" />
    </svg>
  )
}

export function ChatIcon() {
  return (
    <svg {...base}>
      <path d="M4.5 6A1.5 1.5 0 0 1 6 4.5h12A1.5 1.5 0 0 1 19.5 6v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5v-3.5H6A1.5 1.5 0 0 1 4.5 15z" />
      <path d="M8.5 9.5h7M8.5 12.5h4.5" />
    </svg>
  )
}

export function SparklesIcon() {
  return (
    <svg {...base}>
      <path d="M12 3.5l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8zM5 3l.7 2.3L8 6l-2.3.7L5 9l-.7-2.3L2 6l2.3-.7z" />
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <svg {...base}>
      <path d="M5 4h3.5l1.6 4-2.1 1.3a11 11 0 0 0 6.7 6.7l1.3-2.1 4 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" />
    </svg>
  )
}

export function MailIcon() {
  return (
    <svg {...base}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="M4 6.5l8 6 8-6" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg {...base}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function MenuIcon() {
  return (
    <svg {...base}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function DownloadIcon() {
  return (
    <svg {...base}>
      <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
    </svg>
  )
}

/** Points along the reading direction; mirrored in RTL by the .arrow class. */
export function ArrowIcon() {
  return (
    <svg {...base} className="arrow">
      <path d="M4 12h15m0 0l-5.5-5.5M19 12l-5.5 5.5" />
    </svg>
  )
}

export function SearchIcon() {
  return (
    <svg {...base}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M15.8 15.8L20 20" />
    </svg>
  )
}

export function GridIcon() {
  return (
    <svg {...base}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
    </svg>
  )
}

export function ListIcon() {
  return (
    <svg {...base}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth={2.6} />
    </svg>
  )
}

export function PinIcon() {
  return (
    <svg {...base}>
      <path d="M12 21s6.5-6 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.4" />
    </svg>
  )
}

export function BuildingIcon() {
  return (
    <svg {...base}>
      <path d="M4 20.5V5.5A1.5 1.5 0 0 1 5.5 4h7A1.5 1.5 0 0 1 14 5.5v15" />
      <path d="M14 10h4.5A1.5 1.5 0 0 1 20 11.5v9M3 20.5h18" />
      <path d="M7 8h4M7 12h4M7 16h4M17 14v3" />
    </svg>
  )
}

export function KeyIcon() {
  return (
    <svg {...base}>
      <circle cx="8" cy="8" r="4" />
      <path d="M11 11l8 8m-3 0l2-2m-5-1l2-2" />
    </svg>
  )
}

export function HandshakeIcon() {
  return (
    <svg {...base}>
      <path d="M3 11l3.5-3.5a2 2 0 0 1 2.8 0L12 10l2.7-2.5a2 2 0 0 1 2.8 0L21 11" />
      <path d="M12 10l-2.5 2.5a1.6 1.6 0 0 0 2.3 2.3l.7-.7.9.9a1.5 1.5 0 0 0 2.2-2m-2.2 2l1.3 1.3a1.5 1.5 0 0 0 2.1-2.1" />
    </svg>
  )
}

/** Filled when `on`, outlined when not: one shape, two states. */
export function StarIcon({ on = true }: { on?: boolean }) {
  return (
    <svg {...base} fill={on ? 'currentColor' : 'none'} className={on ? undefined : 'is-empty'}>
      <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.15 1 5.85L12 16.95 6.75 19.7l1-5.85L3.5 9.7l5.9-.9z" />
    </svg>
  )
}

/** Google's "G", in its own four colours: the attribution Google asks for beside its reviews. */
export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  )
}

export function PlayIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5l6 3.5-6 3.5z" />
    </svg>
  )
}

export function FacebookIcon() {
  return (
    <svg {...base}>
      <path d="M14.5 8.5h2M14.5 21V9.8c0-1.3.9-2.3 2.2-2.3h1.3" />
      <path d="M11 12.5h5.5" />
    </svg>
  )
}

export function XIcon() {
  return (
    <svg {...base}>
      <path d="M5 5l14 14M19 5l-5.6 6.4M10.6 13.6L5 19" />
    </svg>
  )
}

export function PinterestIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="12" r="8" />
      <path d="M11.2 9.8a2.2 2.2 0 1 1 1.8 4.2c-.9 0-1.4-.5-1.4-.5M11.8 11.5L10 20" />
    </svg>
  )
}

export function LinkedInIcon() {
  return (
    <svg {...base}>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M8 10.5V16M8 7.8v.2M12 16v-3.2a1.8 1.8 0 0 1 3.6 0V16" />
    </svg>
  )
}

export function InstagramIcon() {
  return (
    <svg {...base}>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.4" />
      <path d="M16.8 7.2v.1" />
    </svg>
  )
}

export function SunIcon({ className }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
    </svg>
  )
}

export function MoonIcon({ className }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />
    </svg>
  )
}
