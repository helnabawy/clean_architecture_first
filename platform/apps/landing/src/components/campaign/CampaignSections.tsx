import Image from 'next/image'

import { brochureHref, mediaURL } from '@/lib/cms'
import { bedrooms, number, price, priceLabel, quarter, rel, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import type { Area, Developer, Media, Page, Project } from '@/lib/types'
import { DownloadIcon, WhatsAppIcon } from '../icons'
import { TwoTone, plain } from '../TwoTone'
import { picture } from '../view'
import { ImageSlider, type Slide } from './ImageSlider'
import { UnitRegister, type UnitRow } from './UnitRegister'

type Block = NonNullable<Page['layout']>[number]
type Of<T extends Block['blockType']> = Extract<Block, { blockType: T }>

export const CAMPAIGN_TYPES = ['projectHero', 'incentives', 'unitSchedule', 'projectSlider', 'paymentPlan', 'amenityGroups', 'projectLocation'] as const
export type CampaignBlock = Of<(typeof CAMPAIGN_TYPES)[number]>
export const isCampaignBlock = (b: Block): b is CampaignBlock => (CAMPAIGN_TYPES as readonly string[]).includes(b.blockType)

/** The id of the closing form every campaign action points at. */
export const REGISTER = 'advisor'

function Head({ id, heading, intro, fallback }: { id: string; heading?: string | null; intro?: string | null; fallback: string }) {
  return (
    <div className="section__head">
      <h2 id={id} className="section__title display">
        <TwoTone text={heading || fallback} />
      </h2>
      {intro && <p className="section__intro">{intro}</p>}
    </div>
  )
}

const sqft = (n: number | null | undefined, site: Site) => (n ? `${number(n, site.locale)} ${t(site.locale).sqft}` : null)

/* ── Hero ─────────────────────────────────────────────────── */

function ProjectHero({ block, project: p, site, index }: { block: Of<'projectHero'>; project: Project; site: Site; index: number }) {
  const d = t(site.locale)
  const c = d.campaign
  const area = rel<Area>(p.area)
  const developer = rel<Developer>(p.developer)
  const photo = picture(block.media ?? p.cover, 'wide')
  const logo = rel<Media>(p.logo)
  const Title = index === 0 ? 'h1' : 'h2'
  const wa = whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${p.title}`)
  const beds = bedrooms(p, site.locale)
  /* The hero says how it is paid in words: the first share and the last ("5% down payment · 50% on handover"); the full split is in the plan section. */
  const milestones = (p.paymentPlan ?? []).filter((m) => m.percent)
  const ends = milestones.length > 1 ? [milestones[0]!, milestones[milestones.length - 1]!] : milestones
  const plan = ends.length
    ? ends.map((m) => `${m.percent}% ${site.locale === 'en' ? m.label.charAt(0).toLowerCase() + m.label.slice(1) : m.label}`).join(' · ')
    : null
  const handover = quarter(p.handover, site.locale)
  const facts = [
    { label: d.price, value: priceLabel(p, site.locale) },
    ...(beds ? [{ label: d.bedrooms, value: beds }] : []),
    ...(plan ? [{ label: d.plan, value: plan }] : []),
    ...(handover ? [{ label: d.handover, value: handover }] : []),
  ]
  const brochure = brochureHref(p)
  const devLogo = rel<Media>(developer?.logo)
  const full = block.variant === 'full'

  return (
    <section className={`cp-hero cp-hero--${full ? 'full' : 'split'}`} aria-labelledby="cp-title">
      {photo && (
        <figure className="cp-hero__plate">
          <Image
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt || p.title}
            sizes={full ? '100vw' : '(max-width: 960px) 100vw, 60vw'}
            priority
          />
        </figure>
      )}
      <div className="cp-hero__entry deep">
        {(logo?.url || devLogo?.url) && (
          <div className="cp-hero__brand">
            {logo?.url && <img className="cp-hero__logo" src={mediaURL(logo.url)!} width={logo.width ?? 240} height={logo.height ?? 80} alt="" />}
            {/* The developer's mark, set in white like the project's: it is their launch. */}
            {devLogo?.url && developer && (
              <img
                className="cp-hero__dev"
                src={mediaURL(devLogo.url)!}
                width={devLogo.width ?? 160}
                height={devLogo.height ?? 96}
                alt={developer.name}
              />
            )}
          </div>
        )}
        <div className="cp-hero__body">
          <div className="cp-hero__lead">
            <Title id="cp-title" className="cp-hero__title display">
              <TwoTone text={block.heading || p.title} />
            </Title>
            <p className="cp-hero__meta">{[area?.name, developer ? c.by(developer.name) : null].filter(Boolean).join(' · ')}</p>
          </div>
          <p className="cp-hero__summary">{block.subheading || p.summary}</p>
          <dl className="cp-hero__facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="cp-hero__actions">
            <a className="btn btn--action" href={`#${REGISTER}`}>
              {brochure && <DownloadIcon />}
              {brochure ? c.brochure : d.viewing}
            </a>
            {wa && (
              <a className="btn btn--line" href={wa} target="_blank" rel="noopener">
                <WhatsAppIcon />
                {d.whatsappShort}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Incentives ───────────────────────────────────────────── */

function Incentives({ block, project: p, site, index }: { block: Of<'incentives'>; project: Project; site: Site; index: number }) {
  const items = p.incentives ?? []
  if (!items.length) return null
  const c = t(site.locale).campaign
  const id = `cp-incentives-${index}`
  return (
    <section className="cp-offer" aria-labelledby={id}>
      <div className="wrap cp-offer__row">
        <h2 id={id} className="cp-offer__title">
          {plain(block.heading || c.incentives)}
        </h2>
        <ul className="cp-offer__list">
          {items.map((i) => (
            <li key={i.id ?? i.label}>
              <strong>{i.figure}</strong>
              <span>{i.label}</span>
            </li>
          ))}
        </ul>
      </div>
      {block.intro && <p className="wrap cp-offer__note">{block.intro}</p>}
    </section>
  )
}

/* ── Unit schedule ────────────────────────────────────────── */

function UnitSchedule({ block, project: p, site, index }: { block: Of<'unitSchedule'>; project: Project; site: Site; index: number }) {
  const units = p.unitTypes ?? []
  if (!units.length) return null
  const d = t(site.locale)
  const c = d.campaign
  const id = `cp-units-${index}`
  const rows: UnitRow[] = units.map((u, i) => ({
    key: u.id ?? String(i),
    name: u.name,
    category: u.category ?? null,
    area: u.sizeFrom && u.sizeTo && u.sizeTo > u.sizeFrom ? `${number(u.sizeFrom, site.locale)}–${sqft(u.sizeTo, site)}` : sqft(u.sizeFrom, site),
    plot: sqft(u.plotSize, site),
    units: u.totalUnits ? number(u.totalUnits, site.locale) : null,
    price: u.priceFrom ? price(u.priceFrom, p.currency ?? 'AED', site.locale) : null,
    image: picture(u.image, 'wide'),
    plan: picture(u.floorPlan, 'wide'),
    showLabel: c.showUnit(u.name),
  }))

  return (
    <section className="section" aria-labelledby={id}>
      <div className="wrap">
        <Head id={id} heading={block.heading} intro={block.intro} fallback={c.schedule} />
        {block.variant === 'cards' ? (
          <ul className="cp-unitcards">
            {rows.map((r) => (
              <li key={r.key}>
                {r.image && <Image src={r.image.src} width={r.image.width} height={r.image.height} alt={r.image.alt || r.name} sizes="(max-width: 760px) 100vw, 33vw" />}
                <h3>{r.name}</h3>
                <dl>
                  {[
                    [c.area, r.area],
                    [c.plot, r.plot],
                    [c.units, r.units],
                    [c.from, r.price],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <UnitRegister
            rows={rows}
            caption={`${p.title}: ${c.schedule}`}
            labels={{
              unit: c.unit,
              area: c.area,
              plot: c.plot,
              units: c.units,
              from: c.from,
              render: c.render,
              floorPlan: c.floorPlan,
              noPlan: c.noPlan,
            }}
          />
        )}
        <p className="cp-small">{c.disclaimer}</p>
      </div>
    </section>
  )
}

/* ── Image slider ─────────────────────────────────────────── */

function ProjectSlider({ block, project: p, site, index }: { block: Of<'projectSlider'>; project: Project; site: Site; index: number }) {
  const c = t(site.locale).campaign
  const source = block.images?.length ? block.images : (p.gallery ?? [])
  // The uploaded original, not a resized step: the optimiser cuts it to the visitor's screen.
  const slides: Slide[] = source
    .map((m) => rel<Media>(m))
    .filter((m): m is Media => Boolean(m?.url))
    .map((m) => ({ src: mediaURL(m.url)!, width: m.width ?? 3840, height: m.height ?? 2160, alt: m.alt ?? '', caption: m.caption || m.alt || '' }))
  if (!slides.length) return null
  const id = `cp-slider-${index}`
  return (
    <section className="section cp-slider" aria-labelledby={block.heading ? id : undefined} aria-label={block.heading ? undefined : c.slider}>
      {(block.heading || block.intro) && (
        <div className="wrap">
          <Head id={id} heading={block.heading} intro={block.intro} fallback={c.slider} />
        </div>
      )}
      <ImageSlider slides={slides} label={plain(block.heading || c.slider)} labels={{ prev: c.prevSlide, next: c.nextSlide }} />
    </section>
  )
}

/* ── Payment plan ─────────────────────────────────────────── */

function PaymentPlan({ block, project: p, site, index }: { block: Of<'paymentPlan'>; project: Project; site: Site; index: number }) {
  const plan = (p.paymentPlan ?? []).filter((m) => m.percent)
  if (!plan.length) return null
  const c = t(site.locale).campaign
  const id = `cp-plan-${index}`
  return (
    <section className="section section--stone" aria-labelledby={id}>
      <div className="wrap">
        <Head id={id} heading={block.heading} intro={block.intro} fallback={c.plan} />
        <div className="ruler" role="img" aria-label={plan.map((m) => `${m.percent}% ${m.label}`).join(', ')}>
          {plan.map((m) => (
            <div key={m.id ?? m.label} className="ruler__seg" style={{ flex: `${m.percent} 1 0` }}>
              {m.percent}%
            </div>
          ))}
        </div>
        <ol className="cp-steps">
          {plan.map((m) => (
            <li key={m.id ?? m.label}>
              <span className="cp-steps__pct">{m.percent}%</span>
              <span className="cp-steps__label">{m.label}</span>
              {m.when && <span className="cp-steps__when">{m.when}</span>}
            </li>
          ))}
        </ol>
        {block.note && <p className="cp-small">{block.note}</p>}
      </div>
    </section>
  )
}

/* ── Amenity chapters ─────────────────────────────────────── */

function AmenityGroups({ block, project: p, site, index }: { block: Of<'amenityGroups'>; project: Project; site: Site; index: number }) {
  const groups = p.amenityGroups ?? []
  if (!groups.length) return null
  const c = t(site.locale).campaign
  const id = `cp-amenities-${index}`
  return (
    <section className="section" aria-labelledby={id}>
      <div className="wrap">
        <Head id={id} heading={block.heading} intro={block.intro} fallback={c.amenities} />
        <div className="cp-chapters">
          {groups.map((g) => {
            const img = picture(g.image, 'wide')
            const items = (g.items ?? '').split('\n').map((s) => s.trim()).filter(Boolean)
            return (
              <article key={g.id ?? g.title} className={`cp-chapter${img ? '' : ' cp-chapter--text'}`}>
                {img && (
                  <figure className="cp-chapter__plate">
                    <Image src={img.src} width={img.width} height={img.height} alt={img.alt || g.title} sizes="(max-width: 900px) 100vw, 55vw" />
                  </figure>
                )}
                <div className="cp-chapter__body">
                  <h3 className="cp-chapter__title">{g.title}</h3>
                  {items.length > 0 && (
                    <ul className="cp-chapter__list">
                      {items.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ── Location ─────────────────────────────────────────────── */

function ProjectLocation({ block, project: p, site, index }: { block: Of<'projectLocation'>; project: Project; site: Site; index: number }) {
  const d = t(site.locale)
  const nearby = p.nearby ?? []
  const img = picture(block.media, 'wide')
  if (!img && !nearby.length) return null
  const id = `cp-location-${index}`
  const longest = Math.max(...nearby.map((n) => n.minutes), 1)
  return (
    <section className="section" aria-labelledby={id}>
      <div className="wrap">
        <Head id={id} heading={block.heading} intro={block.intro} fallback={d.campaign.location} />
        <div className={`cp-location${img && nearby.length ? '' : ' cp-location--single'}`}>
          {img && (
            <figure className="cp-location__plate">
              <Image src={img.src} width={img.width} height={img.height} alt={img.alt || `${p.title} · ${d.campaign.masterplan}`} sizes="(max-width: 900px) 100vw, 60vw" />
            </figure>
          )}
          {nearby.length > 0 && (
            <ul className="distances">
              {nearby.map((n) => (
                <li key={n.id ?? n.place} className="distance">
                  <span>{n.place}</span>
                  <span className="distance__min">{d.minutes(n.minutes, n.mode ?? 'drive')}</span>
                  <span className="distance__bar" aria-hidden style={{ width: `${(n.minutes / longest) * 100}%` }} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

export function CampaignSection({ block, project, site, index }: { block: CampaignBlock; project: Project | null; site: Site; index: number }) {
  if (!project) return null
  switch (block.blockType) {
    case 'projectHero':
      return <ProjectHero block={block} project={project} site={site} index={index} />
    case 'incentives':
      return <Incentives block={block} project={project} site={site} index={index} />
    case 'unitSchedule':
      return <UnitSchedule block={block} project={project} site={site} index={index} />
    case 'projectSlider':
      return <ProjectSlider block={block} project={project} site={site} index={index} />
    case 'paymentPlan':
      return <PaymentPlan block={block} project={project} site={site} index={index} />
    case 'amenityGroups':
      return <AmenityGroups block={block} project={project} site={site} index={index} />
    case 'projectLocation':
      return <ProjectLocation block={block} project={project} site={site} index={index} />
  }
}
