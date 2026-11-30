import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { PhoneIcon, WhatsAppIcon } from './icons'
import { FactValue } from './FactValue'
import { LeadForm } from './LeadForm'
import { privacyHref } from './links'

/** The close of every page: a painted band with the form and a direct line. */
export function Advisor({
  site,
  heading,
  intro,
  intent = 'consultation',
  submitLabel,
  successMessage,
  project,
  facts,
  askReason = false,
}: {
  site: Site
  heading: string
  intro?: string | null
  intent?: string
  submitLabel?: string | null
  successMessage?: string | null
  project?: { slug: string; name: string }
  facts?: { id?: string | null; label: string; value: string }[] | null
  /** Ask whether the visitor is buying to invest or to live (campaign pages). */
  askReason?: boolean
}) {
  const d = t(site.locale)
  const agency = site.brand?.siteName ?? site.tenant.name
  const wa = whatsappHref(site.brand?.whatsapp, project ? `${d.whatsapp}: ${project.name}` : d.whatsapp)
  const phone = site.brand?.phone

  return (
    <section id="advisor" className="section deep" aria-labelledby="advisor-title">
      <div className="wrap advisor__grid">
        <div>
          <h2 id="advisor-title" className="advisor__title display">
            {heading}
          </h2>
          {intro && <p className="advisor__intro">{intro}</p>}
          {facts?.length ? (
            <dl className="factsline factsline--deep">
              {facts.map((f) => (
                <div key={f.id ?? f.label}>
                  <dt>{f.label}</dt>
                  <dd>
                    <FactValue value={f.value} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {(wa || phone) && (
            <div className="advisor__direct">
              <p className="label">{d.form.or}</p>
              <div className="row">
                {wa && (
                  <a className="btn btn--action" href={wa} target="_blank" rel="noopener">
                    <WhatsAppIcon />
                    {d.whatsapp}
                  </a>
                )}
                {phone && (
                  <a className="btn btn--line" href={`tel:${phone}`}>
                    <PhoneIcon />
                    <span dir="ltr">
                      {phone}
                    </span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
        <LeadForm
          locale={site.locale}
          intent={intent}
          project={project?.slug}
          privacyHref={privacyHref(site)}
          privacyLabel={d.form.privacy}
          reason={askReason ? { label: d.campaign.reason, invest: d.campaign.reasonInvest, live: d.campaign.reasonLive } : undefined}
          brochureLabels={{ ready: d.campaign.brochureReady, download: d.campaign.download }}
          labels={{
            ...d.form,
            consent: d.form.consent(agency),
            submit: submitLabel || d.form.submit,
            success: successMessage || d.form.success,
          }}
        />
      </div>
    </section>
  )
}
