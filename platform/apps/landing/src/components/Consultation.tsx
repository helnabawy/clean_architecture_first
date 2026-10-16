import Image from 'next/image'

import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { PhoneIcon, WhatsAppIcon } from './icons'
import { LeadForm } from './LeadForm'
import { privacyHref } from './links'
import type { Picture } from './view'

/**
 * The reference's closing section: the consultation form on the reading-start
 * side and an advisor standing in an arch beside it. The arch is drawn from the
 * palette; the portrait keeps its own edges.
 */
export function Consultation({
  site,
  heading,
  intro,
  intent = 'consultation',
  submitLabel,
  successMessage,
  portrait,
  advisor,
  showDirect = true,
}: {
  site: Site
  heading: string
  intro?: string | null
  intent?: string
  submitLabel?: string | null
  successMessage?: string | null
  portrait?: Picture | null
  advisor?: { name: string; role?: string | null } | null
  showDirect?: boolean
}) {
  const d = t(site.locale)
  const agency = site.brand?.siteName ?? site.tenant.name
  const wa = whatsappHref(site.brand?.whatsapp, d.whatsapp)
  const phone = site.brand?.phone

  return (
    <div className="consult">
      <div>
        <h3 className="consult__title">{heading}</h3>
        {intro && <p className="section__intro">{intro}</p>}
        <LeadForm
          locale={site.locale}
          intent={intent}
          privacyHref={privacyHref(site)}
          privacyLabel={d.form.privacy}
          labels={{
            ...d.form,
            consent: d.form.consent(agency),
            submit: submitLabel || d.form.submit,
            success: successMessage || d.form.success,
          }}
        />
        {showDirect && (wa || phone) && (
          <div className="advisor__direct">
            <p className="label">{d.form.or}</p>
            <div className="row">
              {wa && (
                <a className="btn btn--wa btn--small" href={wa} target="_blank" rel="noopener">
                  <WhatsAppIcon />
                  {d.whatsapp}
                </a>
              )}
              {phone && (
                <a className="btn btn--line btn--small" href={`tel:${phone}`}>
                  <PhoneIcon />
                  <span dir="ltr">{phone}</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {portrait && (
        <figure className="consult__portrait">
          <Image
            src={portrait.src}
            alt={portrait.alt || (advisor?.name ?? '')}
            width={portrait.width}
            height={portrait.height}
            sizes="(max-width: 960px) 320px, 420px"
          />
          {advisor?.name && (
            <figcaption>
              <strong>{advisor.name}</strong>
              {advisor.role}
            </figcaption>
          )}
        </figure>
      )}
    </div>
  )
}
