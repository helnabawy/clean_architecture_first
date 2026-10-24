import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { BrandLogo } from './BrandLogo'
import { CloseIcon, MenuIcon, WhatsAppIcon } from './icons'
import { NavLink } from './NavLink'
import { NavMenu, type NavChild } from './NavMenu'
import { ThemeToggle } from './ThemeToggle'
import { hrefFor, localePath } from './links'

/** The catalogue masthead: mark, sections, language and the advisor line. */
export function Masthead({ site, altPath }: { site: Site; altPath: string }) {
  const d = t(site.locale)
  const name = site.brand?.siteName ?? site.tenant.name
  const resolve = (link: Parameters<typeof hrefFor>[0]) => hrefFor(link, site.locale, site.brand?.whatsapp)
  /* An item with sub-items is a menu: its own link, if any, is not used, so the
     label only has to name the group. */
  const items = (site.navigation?.header ?? [])
    .map((item) => ({
      label: item.link?.label,
      href: resolve(item.link),
      children: (item.children ?? [])
        .map((c) => ({ label: c.link?.label, href: resolve(c.link) }))
        .filter((c): c is NavChild => Boolean(c.label && c.href)),
    }))
    .filter((i): i is { label: string; href: string | null; children: NavChild[] } => Boolean(i.label && (i.href || i.children.length)))
  const wa = whatsappHref(site.brand?.whatsapp, d.whatsapp)
  /* The header button is the editor's to switch off. Left on with no link set,
     it is the WhatsApp line, as it always was; a WhatsApp link keeps the
     prefilled message rather than opening an empty chat. */
  const ctaSettings = site.navigation?.headerCta
  const ctaLink = ctaSettings?.link
  const ctaIsWhatsApp = !ctaLink?.type || ctaLink.type === 'whatsapp' || !resolve(ctaLink)
  const cta =
    ctaSettings?.enabled === false
      ? null
      : ctaIsWhatsApp
        ? wa && { href: wa, label: ctaLink?.label || d.whatsapp, whatsapp: true }
        : { href: resolve(ctaLink)!, label: ctaLink?.label || d.whatsapp, whatsapp: false }
  const other = site.locale === 'en' ? 'ar' : 'en'
  const bilingual = site.tenant.enabledLocales?.includes(other)

  return (
    <header className="masthead">
      <div className="wrap masthead__row">
        <NavLink href={localePath('/', site.locale)} className="masthead__mark" aria-label={name}>
          <BrandLogo
            site={site}
            size={{ width: 140, height: 32 }}
            fallback={{
              light: { src: '/lamaison-logo.png', width: 300, height: 119 },
              dark: { src: '/lamaison-logo-dark.png', width: 300, height: 119 },
            }}
          />
        </NavLink>

        {items.length > 0 && (
          <nav className="masthead__nav" aria-label={d.menu}>
            {items.map((i) =>
              i.children.length ? (
                <NavMenu key={i.label} label={i.label} items={i.children} />
              ) : (
                <NavLink key={i.href} href={i.href!}>
                  {i.label}
                </NavLink>
              ),
            )}
          </nav>
        )}

        {bilingual && (
          <a className="masthead__lang" href={localePath(altPath, other)} hrefLang={other} lang={other} aria-label={d.languageLabel}>
            {d.languageName}
          </a>
        )}

        <ThemeToggle labels={{ theme: d.theme, toDark: d.themeToDark, toLight: d.themeToLight }} />

        {cta &&
          (cta.whatsapp ? (
            <a className="btn btn--line btn--small" href={cta.href} target="_blank" rel="noopener">
              <WhatsAppIcon />
              <span className="masthead__cta-text">{cta.label}</span>
              <span className="visually-hidden">{d.whatsappShort}</span>
            </a>
          ) : (
            <a className="btn btn--line btn--small" href={cta.href}>
              {cta.label}
            </a>
          ))}

        <details className="masthead__menu">
          {/* The same button closes the drawer, so it says so while it is open. */}
          <summary>
            <span className="masthead__menu-closed">
              <MenuIcon />
              {d.menu}
            </span>
            <span className="masthead__menu-open">
              <CloseIcon />
              {d.close}
            </span>
          </summary>
          <nav className="masthead__drawer" aria-label={d.menu}>
            {items.map((i) =>
              i.children.length ? (
                <div key={i.label} className="masthead__group" role="group" aria-label={i.label}>
                  <span aria-hidden>{i.label}</span>
                  {i.children.map((c) => (
                    <NavLink key={c.href} href={c.href}>
                      {c.label}
                    </NavLink>
                  ))}
                </div>
              ) : (
                <NavLink key={i.href} href={i.href!}>
                  {i.label}
                </NavLink>
              ),
            )}
            {bilingual && (
              <a href={localePath(altPath, other)} hrefLang={other} lang={other}>
                {d.languageName}
              </a>
            )}
          </nav>
        </details>
      </div>
    </header>
  )
}
