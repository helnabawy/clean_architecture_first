import Link from 'next/link'

import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { WhatsAppIcon } from './icons'
import { hrefFor, localePath } from './links'

const SOCIAL: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  x: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  'google-business': 'Google',
}

export function Footer({ site }: { site: Site }) {
  const d = t(site.locale)
  const b = site.brand
  const name = b?.siteName ?? site.tenant.name
  const legal = (site.navigation?.legal ?? [])
    .map((l) => ({ label: l.link?.label, href: hrefFor(l.link, site.locale) }))
    .filter((l): l is { label: string; href: string } => Boolean(l.label && l.href))
  const wa = whatsappHref(b?.whatsapp, d.whatsapp)
  const year = new Date().getFullYear()

  return (
    <>
      <footer className="footer tar">
        <div className="wrap">
          <div className="footer__grid">
            <div>
              <p className="footer__mark sign">{name}</p>
              {b?.description && <p>{b.description}</p>}
            </div>
            {b?.address && (
              <div>
                <h2 className="label">{d.footer.office}</h2>
                <address>{b.address}</address>
              </div>
            )}
            <div>
              <h2 className="label">{d.footer.contact}</h2>
              <ul>
                {b?.phone && (
                  <li>
                    <a href={`tel:${b.phone}`} dir="ltr" className="figures">
                      {b.phone}
                    </a>
                  </li>
                )}
                {b?.email && (
                  <li>
                    <a href={`mailto:${b.email}`}>{b.email}</a>
                  </li>
                )}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener">
                      {d.whatsappShort}
                    </a>
                  </li>
                )}
              </ul>
            </div>
            {(b?.socials?.length ?? 0) > 0 && (
              <div>
                <h2 className="label">{d.footer.follow}</h2>
                <ul>
                  {b!.socials!.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener me">
                        {SOCIAL[s.platform] ?? s.platform}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="footer__base">
            <span>
              © {year} {b?.legalName ?? name}. {d.footer.rights}
              {(b?.licenses ?? []).map((l) => (
                <span key={l.number}>
                  {' '}
                  · {l.authority} <span className="figures">{l.number}</span>
                </span>
              ))}
            </span>
            {legal.length > 0 && (
              <ul>
                {legal.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </footer>
      {wa && site.navigation?.floatingWhatsApp !== false && (
        <a className="btn btn--action float-wa" href={wa} target="_blank" rel="noopener" aria-label={d.whatsapp}>
          <WhatsAppIcon />
          <span className="float-wa__text">{d.whatsappShort}</span>
        </a>
      )}
    </>
  )
}

export { localePath }
