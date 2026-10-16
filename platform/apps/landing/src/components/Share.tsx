import { t } from '@/lib/i18n'
import type { Locale } from '@/lib/types'
import { FacebookIcon, PinterestIcon, WhatsAppIcon, XIcon } from './icons'

/**
 * The article's share row. Plain links to each network's share URL: no
 * third-party scripts, nothing loads until a reader chooses a network.
 * Google+ from the old site is gone (the service closed in 2019); WhatsApp
 * takes its place, being how most of this audience passes a link on.
 */
export function Share({ url, title, image, locale }: { url: string; title: string; image?: string | null; locale: Locale }) {
  const d = t(locale)
  const u = encodeURIComponent(url)
  const text = encodeURIComponent(title)
  const networks = [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <FacebookIcon /> },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${u}&text=${text}`, icon: <XIcon /> },
    {
      name: 'Pinterest',
      href: `https://pinterest.com/pin/create/button/?url=${u}&description=${text}${image ? `&media=${encodeURIComponent(image)}` : ''}`,
      icon: <PinterestIcon />,
    },
    { name: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, icon: <WhatsAppIcon /> },
  ]

  return (
    <div className="share">
      <span className="share__label">{d.share}</span>
      <ul className="share__list">
        {networks.map((n) => (
          <li key={n.name}>
            <a className="share__link" href={n.href} target="_blank" rel="noopener" aria-label={d.shareOn(n.name)} title={d.shareOn(n.name)}>
              {n.icon}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
