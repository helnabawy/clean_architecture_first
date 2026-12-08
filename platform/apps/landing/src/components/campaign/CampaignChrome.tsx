import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { BrandLogo } from '../BrandLogo'
import { PhoneIcon, WhatsAppIcon } from '../icons'
import { localePath } from '../links'
import { REGISTER } from './CampaignSections'

/**
 * A campaign keeps the visitor on the launch: the agency's mark, the other
 * language and the direct lines, with no catalogue navigation to wander into.
 */
export function CampaignMasthead({ site, altPath, projectName }: { site: Site; altPath: string; projectName: string }) {
  const d = t(site.locale)
  const name = site.brand?.siteName ?? site.tenant.name
  const wa = whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${projectName}`)
  const phone = site.brand?.phone
  const other = site.locale === 'en' ? 'ar' : 'en'
  const bilingual = site.tenant.enabledLocales?.includes(other)

  return (
    <header className="masthead masthead--campaign">
      <div className="wrap masthead__row">
        <a href={localePath('/', site.locale)} className="masthead__mark" aria-label={name}>
          <BrandLogo
            site={site}
            size={{ width: 140, height: 32 }}
            fallback={{
              light: { src: '/lamaison-logo.png', width: 300, height: 119 },
              dark: { src: '/lamaison-logo-dark.png', width: 300, height: 119 },
            }}
          />
        </a>
        <div className="masthead__tools">
          {bilingual && (
            <a className="masthead__lang" href={localePath(altPath, other)} hrefLang={other} lang={other} aria-label={d.languageLabel}>
              {d.languageName}
            </a>
          )}
          {phone && (
            <a className="btn btn--line btn--small masthead__call" href={`tel:${phone}`}>
              <PhoneIcon />
              <span dir="ltr" className="masthead__cta-text">
                {phone}
              </span>
              <span className="visually-hidden">{d.call}</span>
            </a>
          )}
          {wa && (
            <a className="btn btn--line btn--small" href={wa} target="_blank" rel="noopener">
              <WhatsAppIcon />
              <span className="masthead__cta-text">{d.whatsappShort}</span>
            </a>
          )}
        </div>
      </div>
    </header>
  )
}

/** On phones the two actions stay in reach at the foot of the screen. */
export function CampaignBar({ site, projectName, hasBrochure }: { site: Site; projectName: string; hasBrochure: boolean }) {
  const d = t(site.locale)
  const wa = whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${projectName}`)
  return (
    <div className="cp-bar" role="region" aria-label={d.campaign.sticky}>
      <a className="btn btn--action" href={`#${REGISTER}`}>
        {hasBrochure ? d.campaign.brochure : d.viewing}
      </a>
      {wa && (
        <a className="btn btn--wa" href={wa} target="_blank" rel="noopener" aria-label={d.whatsapp}>
          <WhatsAppIcon />
        </a>
      )}
    </div>
  )
}
