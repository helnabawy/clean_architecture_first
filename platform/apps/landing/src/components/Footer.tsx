import Link from 'next/link'

import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import { getProjects, type Site } from '@/lib/site'
import { BrandLogo } from './BrandLogo'
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './icons'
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

const SOCIAL_ICONS: Record<string, (() => React.ReactElement) | undefined> = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  linkedin: LinkedInIcon,
}

export async function Footer({ site }: { site: Site }) {
  const d = t(site.locale)
  const b = site.brand
  const name = b?.siteName ?? site.tenant.name
  const legal = (site.navigation?.legal ?? [])
    .map((l) => ({ label: l.link?.label, href: hrefFor(l.link, site.locale) }))
    .filter((l): l is { label: string; href: string } => Boolean(l.label && l.href))
  const wa = whatsappHref(b?.whatsapp, d.whatsapp)
  const year = new Date().getFullYear()
  /* The reference's "Latest Listing" column: the most recently updated projects. */
  const projects = (await getProjects(site, {}, 4)).slice(0, 4)

  return (
    <>
      <footer className="footer">
        <div className="wrap">
          <div className="footer__grid">
            <div>
              <p className="footer__mark">
                <BrandLogo site={site} size={{ width: 160, height: 40 }} />
              </p>
              {b?.description && <p>{b.description}</p>}
              {(b?.socials?.length ?? 0) > 0 && (
                <ul className="footer__social">
                  {b!.socials!.map((s) => {
                    const Icon = SOCIAL_ICONS[s.platform]
                    return (
                      <li key={s.url}>
                        <a href={s.url} target="_blank" rel="noopener me" aria-label={SOCIAL[s.platform] ?? s.platform}>
                          {Icon ? <Icon /> : (SOCIAL[s.platform] ?? s.platform)}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
            {b?.address && (
              <div>
                <h2>{d.footer.office}</h2>
                <address>{b.address}</address>
              </div>
            )}
            <div>
              <h2>{d.footer.contact}</h2>
              <ul>
                {b?.phone && (
                  <li>
                    <a href={`tel:${b.phone}`} dir="ltr">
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
            {projects.length > 0 && (
              <div>
                <h2>{d.projects}</h2>
                <ul>
                  {projects.map((p) => (
                    <li key={p.id}>
                      <Link href={localePath(`/projects/${p.slug}`, site.locale)}>{p.title}</Link>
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
                  · {l.authority} <span>{l.number}</span>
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
        <a className="btn btn--wa float-wa" href={wa} target="_blank" rel="noopener" aria-label={d.whatsapp}>
          <WhatsAppIcon />
          <span className="float-wa__text">{d.whatsappShort}</span>
        </a>
      )}
    </>
  )
}

export { localePath }
