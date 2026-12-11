import { Fragment, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { getAgents, getAltAreaNames, getAreas, getJobs, getProjects, getTestimonials, type Site } from '@/lib/site'
import { t } from '@/lib/i18n'
import { rel, whatsappHref } from '@/lib/format'
import { mediaURL } from '@/lib/cms'
import { embedURL } from '@/lib/embed'
import { getGoogleReviews, writeReviewURL } from '@/lib/google-reviews'
import type { Agent, Area, Developer, Media, Page, Project } from '@/lib/types'
import { Advisor } from './Advisor'
import { ApplicationForm } from './ApplicationForm'
import { Cards } from './Cards'
import { Catalogue } from './Catalogue'
import { Consultation } from './Consultation'
import { FactValue } from './FactValue'
import { Hero } from './Hero'
import { MailIcon, PhoneIcon, PinIcon } from './icons'
import { LogoCarousel } from './LogoCarousel'
import { Mosaic } from './Mosaic'
import { Reviews, fromGoogle, fromTestimonial } from './Reviews'
import { RichText } from './RichText'
import { Slideshow } from './Slideshow'
import { TwoTone, plain } from './TwoTone'
import { VacancyList } from './VacancyList'
import { hrefFor, localePath, privacyHref } from './links'
import { picture, projectView } from './view'
import { CampaignSection, isCampaignBlock } from './campaign/CampaignSections'

type Block = NonNullable<Page['layout']>[number]
type Of<T extends Block['blockType']> = Extract<Block, { blockType: T }>

function SectionHead({ id, heading, intro, level = 'h2' }: { id: string; heading?: string | null; intro?: string | null; level?: 'h1' | 'h2' }) {
  if (!heading && !intro) return null
  const Title = level
  return (
    <div className="section__head">
      {heading && (
        <Title id={id} className="section__title display">
          <TwoTone text={heading} />
        </Title>
      )}
      {intro && <p className="section__intro">{intro}</p>}
    </div>
  )
}

/** The property types an editor can actually filter by, taken from the live content. */
async function propertyTypes(site: Site): Promise<string[]> {
  const projects = await getProjects(site, {}, 100)
  return [...new Set(projects.flatMap((p) => p.propertyTypes ?? []))].sort()
}

async function HeroBlock({ block, site, index }: { block: Of<'hero'>; site: Site; index: number }) {
  const actions = (block.actions ?? [])
    .map((a) => ({ label: a.link?.label, href: hrefFor(a.link, site.locale, site.brand?.whatsapp) }))
    .filter((a): a is { label: string; href: string } => Boolean(a.label && a.href))

  return (
    <Hero
      site={site}
      heading={index === 0 ? 'h1' : 'h2'}
      title={block.heading}
      subtitle={block.subheading}
      photo={picture(block.media, 'wide')}
      actions={actions}
      showSearch={Boolean(block.showSearch)}
      types={block.showSearch ? await propertyTypes(site) : []}
    />
  )
}

async function ProjectGridBlock({ block, site, index }: { block: Of<'projectGrid'>; site: Site; index: number }) {
  const d = t(site.locale)
  let projects: Project[]
  if (block.source === 'manual') {
    projects = (block.projects ?? []).map((p) => rel<Project>(p)).filter((p): p is Project => Boolean(p))
  } else {
    const f = block.filter ?? {}
    const and: Record<string, unknown>[] = []
    if (f.exclusiveOnly) and.push({ exclusive: { equals: true } })
    if (f.status?.length) and.push({ status: { in: f.status.join(',') } })
    const areaIds = (f.areas ?? []).map((a) => (typeof a === 'object' ? a.id : a))
    if (areaIds.length) and.push({ area: { in: areaIds.join(',') } })
    const devIds = (f.developers ?? []).map((v) => (typeof v === 'object' ? v.id : v))
    if (devIds.length) and.push({ developer: { in: devIds.join(',') } })
    projects = await getProjects(site, and.length ? { and } : {}, f.limit ?? 6)
  }
  if (!projects.length) return null

  const id = `projects-${index}`
  const items = projects.map((p) => projectView(p, site))
  const cta = block.cta?.link
  /* An exclusives grid's "see all" opens the index already narrowed to exclusives. */
  const allHref = block.filter?.exclusiveOnly ? '/projects?exclusive=1' : '/projects'
  const linked = hrefFor(cta, site.locale, site.brand?.whatsapp)
  const ctaHref = linked === localePath('/projects', site.locale) ? localePath(allHref, site.locale) : linked

  return (
    /* The exclusives grid is what the masthead's "Exclusives" points at, so it
       carries a stable anchor rather than the block's positional id. */
    <section id={block.filter?.exclusiveOnly ? 'exclusives' : undefined} className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {block.variant === 'spotlight' ? (
          <Catalogue items={items} />
        ) : (
          <Cards items={items} locale={site.locale} badge={block.filter?.exclusiveOnly ? 'exclusive' : 'status'} />
        )}
        <p className="section__more">
          <Link className="btn btn--line" href={ctaHref || localePath(allHref, site.locale)}>
            {cta?.label || d.viewAllProjects}
          </Link>
        </p>
      </div>
    </section>
  )
}

async function AreaTilesBlock({ block, site, index }: { block: Of<'areaTiles'>; site: Site; index: number }) {
  const d = t(site.locale)
  const wanted = (block.areas ?? []).map((a) => (typeof a === 'object' ? a.id : a))
  const [all, alt, projects] = await Promise.all([getAreas(site), getAltAreaNames(site), getProjects(site)])
  const areas = wanted.map((id) => all.find((a) => a.id === id)).filter((a): a is Area => Boolean(a))
  if (!areas.length) return null
  const id = `areas-${index}`

  return (
    <section id="areas" className="section section--stone" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />

        {block.variant === 'grid' ? (
          <ul className="islands">
            {areas.map((a) => {
              const here = projects.filter((p) => (typeof p.area === 'object' ? p.area?.id : p.area) === a.id)
              const altName = alt.get(a.id)
              const plate = picture(a.cover, 'card')
              return (
                <li key={a.id} className={plate ? 'island' : 'island island--bare'}>
                  {plate && (
                    <figure className="island__plate">
                      <Image src={plate.src} width={plate.width} height={plate.height} alt={plate.alt} sizes="(max-width: 1100px) 100vw, 40vw" />
                    </figure>
                  )}
                  <div className="island__text">
                    <div className="island__head">
                      <h3 className="island__name">{a.name}</h3>
                      {altName && altName !== a.name && (
                        <p className="island__alt" lang={site.locale === 'en' ? 'ar' : 'en'}>
                          {altName}
                        </p>
                      )}
                      <p className="island__count label">{d.projectsCount(here.length)}</p>
                    </div>
                    <p className="island__summary">{a.summary}</p>
                    <div className="island__projects">
                      {here.length ? (
                        here.map((p) => (
                          <Link key={p.id} href={localePath(`/projects/${p.slug}`, site.locale)}>
                            {p.title}
                          </Link>
                        ))
                      ) : (
                        <span>{d.noProjectsYet}</span>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <Mosaic
            locale={site.locale}
            tiles={areas.map((a) => ({
              id: a.id,
              name: a.name,
              href: localePath(`/areas/${a.slug}`, site.locale),
              image: picture(a.cover, 'card'),
            }))}
          />
        )}
      </div>
    </section>
  )
}

/** Company facts as a register line at reading size. */
export function FactsLine({ facts }: { facts: { id?: string | null; label: string; value: string }[] | null | undefined }) {
  if (!facts?.length) return null
  return (
    <dl className="factsline">
      {facts.map((f) => (
        <div key={f.id ?? f.label}>
          <dt>{f.label}</dt>
          <dd>
            <FactValue value={f.value} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

function StatsBlock({ block, site, index }: { block: Of<'stats'>; site: Site; index: number }) {
  const facts = block.useBrandFacts ? site.brand?.facts : block.items
  if (!facts?.length) return null
  const id = `facts-${index}`

  return (
    <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {block.variant === 'large' ? (
          <dl className="stats">
            {facts.map((f) => (
              <div key={f.id ?? f.label}>
                <dd>
                  <FactValue value={f.value} />
                </dd>
                <dt>{f.label}</dt>
              </div>
            ))}
          </dl>
        ) : (
          <FactsLine facts={facts} />
        )}
      </div>
    </section>
  )
}

async function ReviewsBlock({ block, site, index }: { block: Of<'reviews'>; site: Site; index: number }) {
  const minRating = block.minRating ?? 1
  const limit = block.limit ?? 6
  // Google's live listing when the block names one; the approved testimonials otherwise, or if Google fails.
  const google = block.googlePlaceId ? await getGoogleReviews(block.googlePlaceId, site.locale) : null
  const items = google
    ? fromGoogle(google)
        .filter((r) => r.rating >= minRating)
        .slice(0, limit)
    : (await getTestimonials(site, minRating, limit)).map(fromTestimonial)
  const aggregate =
    block.showRating === false
      ? null
      : google?.rating
        ? {
            score: google.rating,
            count: google.count,
            source: 'google',
            profileName: block.aggregate?.profileName || google.name,
            profileUrl: google.url ?? block.aggregate?.profileUrl,
          }
        : block.aggregate
  if (!items.length && !aggregate?.score) return null
  const id = `reviews-${index}`

  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <Reviews
          items={items}
          locale={site.locale}
          aggregate={aggregate}
          title={aggregate?.profileName}
          profileUrl={aggregate?.profileUrl}
          writeUrl={block.googlePlaceId ? writeReviewURL(block.googlePlaceId) : null}
        />
      </div>
    </section>
  )
}

function LogosBlock({ block, site, index }: { block: Of<'logos'>; site: Site; index: number }) {
  const devs = (block.developers ?? []).map((d) => rel<Developer>(d)).filter((d): d is Developer => Boolean(d))
  if (!devs.length) return null
  const id = `developers-${index}`
  const items = devs.map((dev) => {
    const logo = picture(dev.logo, 'thumb')
    const inner = (
      <span className="logos__item">
        {logo && <Image src={logo.src} width={logo.width} height={logo.height} alt="" sizes="160px" />}
        <span className="logos__name">{dev.name}</span>
      </span>
    )
    return {
      key: dev.id,
      node: dev.slug ? <Link href={localePath(`/developers/${dev.slug}`, site.locale)}>{inner}</Link> : inner,
    }
  })

  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {block.variant === 'marquee' ? (
          <LogoCarousel items={items} label={plain(block.heading ?? '') || 'Partners'} />
        ) : (
          <ul className="logos">
            {items.map((it) => (
              <li key={it.key}>{it.node}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function RichTextBlock({ block, index }: { block: Of<'richText'>; index: number }) {
  const id = `text-${index}`
  /* The page's opening section carries its title when there is no title band above it. */
  const Title = index === 0 ? 'h1' : 'h2'
  /* Split sets the heading beside the passage and flush with it: a long passage
     needs a straight reading edge, which the centred section head cannot give. */
  if (block.variant === 'split') {
    return (
      <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
        <div className="wrap split">
          <div className="split__head">
            {block.heading && (
              <Title id={id} className="section__title display">
                <TwoTone text={block.heading} />
              </Title>
            )}
            {block.intro && <p className="section__intro">{block.intro}</p>}
          </div>
          <RichText value={block.content} className="perf" />
        </div>
      </section>
    )
  }
  /* Columns gives each sub-heading its own column, side by side and centred:
     short statements that answer the same question, read across not down. */
  const photo = picture(block.media, 'wide')
  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} level={Title} />
        <RichText value={block.content} className={block.variant === 'columns' ? 'perf perf--columns' : 'perf'} />
        {photo && (
          <figure className="imageband richtext__media">
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 1200px) 100vw, 1200px" />
          </figure>
        )}
      </div>
    </section>
  )
}

function KeyFactsBlock({ block, index }: { block: Of<'keyFacts'>; index: number }) {
  if (!block.items?.length && !block.summary) return null
  const id = `keyfacts-${index}`
  return (
    <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {block.summary && <p className="perf">{block.summary}</p>}
        {block.variant === 'tiles' ? (
          <dl className="stats">
            {(block.items ?? []).map((f) => (
              <div key={f.id ?? f.label}>
                <dd>
                  <FactValue value={f.value} />
                </dd>
                <dt>{f.label}</dt>
              </div>
            ))}
          </dl>
        ) : (
          <FactsLine facts={block.items} />
        )}
      </div>
    </section>
  )
}

function FAQBlock({ block, index }: { block: Of<'faq'>; index: number }) {
  if (!block.items?.length) return null
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead id={`faq-${index}`} heading={block.heading} intro={block.intro} />
        <div className="faq">
          {block.items.map((q) => (
            <details key={q.id ?? q.question}>
              <summary>{q.question}</summary>
              <p>{q.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTABlock({ block, site, index }: { block: Of<'cta'>; site: Site; index: number }) {
  const actions = (block.actions ?? [])
    .map((a) => ({ label: a.link?.label, href: hrefFor(a.link, site.locale, site.brand?.whatsapp) }))
    .filter((a): a is { label: string; href: string } => Boolean(a.label && a.href))
  const photo = block.variant === 'image' ? picture(block.media, 'wide') : null
  const id = `cta-${index}`

  /* The image variant reuses the hero's dissolve, so a mid-page band is the same device as the opening. */
  if (photo) {
    return (
      <Hero
        site={site}
        heading="h2"
        title={block.heading ?? ''}
        subtitle={block.intro}
        photo={photo}
        actions={actions}
      />
    )
  }

  return (
    <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {actions.length > 0 && (
          <div className="hero__actions">
            {actions.map((a, i) => (
              <Link key={a.href} className={`btn ${i === 0 ? 'btn--action' : 'btn--line'}`} href={a.href}>
                {a.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function VideoBlockView({ block, site, index }: { block: Of<'video'>; site: Site; index: number }) {
  const d = t(site.locale)
  const file = rel<Media>(block.video)
  const poster = picture(block.poster, 'wide')
  const src = file?.url ? mediaURL(file.url) : null
  const embed = src ? null : embedURL(block.embedUrl)
  if (!src && !embed) return null
  const id = `video-${index}`

  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className={block.variant === 'contained' ? 'wrap' : 'wrap'}>
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <div className="videoband">
          {src ? (
            <video
              controls
              preload="metadata"
              poster={poster?.src}
              playsInline
              muted={Boolean(block.autoplay)}
              loop={Boolean(block.autoplay)}
              autoPlay={Boolean(block.autoplay)}
            >
              <source src={src} type={file?.mimeType ?? 'video/mp4'} />
            </video>
          ) : (
            <iframe
              src={embed!}
              title={plain(block.heading ?? d.watch)}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
              style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', border: 0 }}
            />
          )}
        </div>
      </div>
    </section>
  )
}

function ImageBandBlock({ block, site, index }: { block: Of<'imageBand'>; site: Site; index: number }) {
  const photo = picture(block.media, 'wide')
  if (!photo) return null
  const id = `band-${index}`
  const href = hrefFor(block.link?.link, site.locale, site.brand?.whatsapp)

  const figure = (
    <figure className="imageband">
      <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="100vw" />
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  )

  return (
    <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
      <div className={block.variant === 'full' ? undefined : 'wrap'}>
        {(block.heading || block.intro) && (
          <div className="wrap">
            <SectionHead id={id} heading={block.heading} intro={block.intro} />
          </div>
        )}
        {href ? <Link href={href}>{figure}</Link> : figure}
      </div>
    </section>
  )
}

function GalleryBlock({ block, index }: { block: Of<'gallery'>; index: number }) {
  const images = (block.images ?? []).map((m) => picture(m, 'wide')).filter((p): p is NonNullable<typeof p> => Boolean(p))
  if (!images.length) return null
  if (block.variant === 'slideshow') {
    return (
      <section className="section section--tight">
        <div className="wrap">
          <SectionHead id={`gallery-${index}`} heading={block.heading} intro={block.intro} />
          <Slideshow slides={images} label={plain(block.heading ?? '') || 'Photographs'} />
        </div>
      </section>
    )
  }
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead id={`gallery-${index}`} heading={block.heading} intro={block.intro} />
        <div className="gallery">
          {images.map((img) => (
            <figure key={img.src}>
              <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(max-width: 760px) 100vw, 50vw" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

async function TeamBlock({ block, site, index }: { block: Of<'team'>; site: Site; index: number }) {
  const d = t(site.locale)
  const picked = (block.agents ?? []).map((a) => rel<Agent>(a)).filter((a): a is Agent => Boolean(a))
  /* No one picked: show every published member, so a new hire appears without editing the page. */
  const agents = picked.length ? picked : await getAgents(site)
  if (!agents.length) return null
  const compact = block.variant === 'list'

  return (
    <section className="section" aria-labelledby={`team-${index}`}>
      <div className="wrap">
        <SectionHead id={`team-${index}`} heading={block.heading} intro={block.intro} />
        <ul className={compact ? 'team team--list' : 'cards'}>
          {agents.map((a) => {
            const photo = picture(a.photo, compact ? 'thumb' : 'card')
            const wa = whatsappHref(a.whatsapp, d.whatsapp)
            const contacts = (
              <>
                {wa && (
                  <a className="btn btn--line btn--small" href={wa} target="_blank" rel="noopener">
                    {d.whatsappShort}
                  </a>
                )}
                {a.phone && (
                  <a className="btn btn--line btn--small" href={`tel:${a.phone.replace(/\s/g, '')}`}>
                    <span dir="ltr">{a.phone}</span>
                  </a>
                )}
                {a.email && (
                  <a className="btn btn--line btn--small" href={`mailto:${a.email}`}>
                    {d.footer.email}
                  </a>
                )}
              </>
            )
            const languages = a.languages?.length ? a.languages.join(' · ') : null
            if (compact) {
              return (
                <li key={a.id} className="agent">
                  {photo && <Image src={photo.src} alt={photo.alt || a.name} width={photo.width} height={photo.height} sizes="96px" />}
                  <div>
                    <p className="agent__name">{a.name}</p>
                    {a.jobTitle && <p className="agent__role">{a.jobTitle}</p>}
                    {languages && <p className="agent__role">{languages}</p>}
                    <div className="row">{contacts}</div>
                  </div>
                </li>
              )
            }
            const hasContacts = Boolean(wa || a.phone || a.email)
            const identity = (
              <>
                <h3 className="card__name">{a.name}</h3>
                {a.jobTitle && <p className="card__meta">{a.jobTitle}</p>}
              </>
            )
            return (
              <li key={a.id} className="card">
                {photo && (
                  <figure className="card__figure team__photo">
                    <Image src={photo.src} alt={photo.alt || a.name} width={photo.width} height={photo.height} sizes="(max-width: 760px) 100vw, 25vw" />
                    {/* The name sits on the portrait; the scrim keeps it readable over any photo. */}
                    <figcaption className="team__id">{identity}</figcaption>
                  </figure>
                )}
                {(!photo || languages || hasContacts) && (
                  <div className="card__body">
                    {!photo && identity}
                    {languages && <p className="card__meta">{languages}</p>}
                    {hasContacts && <div className="row">{contacts}</div>}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function ContactDetailsBlock({ block, site, index }: { block: Of<'contactDetails'>; site: Site; index: number }) {
  const d = t(site.locale)
  const b = site.brand
  if (!b) return null
  const id = `contact-${index}`

  /* Cards: one tile per way to reach the office, as on the live site's About page. */
  if (block.variant === 'cards') {
    const cards = [
      b.address && { icon: <PinIcon />, title: d.footer.office, value: <address>{b.address}</address> },
      b.email && { icon: <MailIcon />, title: d.footer.email, value: <a href={`mailto:${b.email}`}>{b.email}</a> },
      b.phone && {
        icon: <PhoneIcon />,
        title: d.footer.call,
        value: (
          <a href={`tel:${b.phone}`} dir="ltr">
            {b.phone}
          </a>
        ),
      },
    ].filter((c): c is { icon: React.ReactElement; title: string; value: React.ReactElement } => Boolean(c))
    return (
      <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
        <div className="wrap">
          <SectionHead id={id} heading={block.heading} intro={block.intro} />
          <ul className="contactcards">
            {cards.map((c) => (
              <li key={c.title}>
                {c.icon}
                <h3>{c.title}</h3>
                {c.value}
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  return (
    <section className="section section--tight" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <dl className="factsline">
          {b.address && (
            <div>
              <dt>{d.footer.office}</dt>
              <dd style={{ fontSize: '1rem', fontWeight: 400 }}>{b.address}</dd>
            </div>
          )}
          {b.phone && (
            <div>
              <dt>{d.call}</dt>
              <dd>
                <a href={`tel:${b.phone}`} dir="ltr">
                  {b.phone}
                </a>
              </dd>
            </div>
          )}
          {b.email && (
            <div>
              <dt>{d.footer.contact}</dt>
              <dd style={{ fontSize: '1rem', fontWeight: 400 }}>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          )}
          {b.openingHours && (
            <div>
              <dt>{d.footer.office}</dt>
              <dd style={{ fontSize: '1rem', fontWeight: 400 }}>{b.openingHours}</dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  )
}

async function LeadFormBlock({ block, site, index, project }: { block: Of<'leadForm'>; site: Site; index: number; project?: Project | null }) {
  const d = t(site.locale)
  const agent = rel<Agent>(block.agent)
  const id = `lead-${index}`

  /* The band variant keeps the deep spread used on project pages; the others
     are the reference's white consultation section with an advisor beside it. */
  if (block.variant === 'band') {
    return (
      <Advisor
        site={site}
        heading={plain(block.heading || d.whatsapp)}
        intro={block.intro}
        intent={block.intent ?? 'consultation'}
        submitLabel={block.submitLabel}
        successMessage={block.successMessage}
        facts={project ? null : site.brand?.facts}
        project={project?.slug ? { slug: project.slug, name: project.title } : undefined}
        askReason={Boolean(project)}
      />
    )
  }

  return (
    <section id="advisor" className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <Consultation
          site={site}
          heading={block.submitLabel ? plain(block.submitLabel) : d.form.submit}
          intent={block.intent ?? 'consultation'}
          submitLabel={block.submitLabel}
          successMessage={block.successMessage}
          portrait={picture(block.portrait ?? agent?.photo, 'card')}
          advisor={agent ? { name: agent.name, role: agent.jobTitle } : null}
          showDirect={block.showWhatsApp !== false}
        />
      </div>
    </section>
  )
}

function FeaturesBlock({ block, index }: { block: Of<'features'>; index: number }) {
  const items = block.items ?? []
  if (!items.length) return null
  const id = `features-${index}`
  const values = block.variant === 'values'

  return (
    <section className={values ? 'section section--stone' : 'section'} aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {values ? (
          <ul className="values">
            {items.map((it) => (
              <li key={it.id ?? it.title}>
                <span className="values__word display">{it.title}</span>
                {it.text && <span className="values__text">{it.text}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <ul className="reasons">
            {items.map((it) => (
              <li key={it.id ?? it.title}>
                <h3 className="reasons__title">{it.title}</h3>
                {it.text && <p className="reasons__text">{it.text}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function QuotesBlock({ block, index }: { block: Of<'quotes'>; index: number }) {
  const items = block.items ?? []
  if (!items.length) return null
  const id = `quotes-${index}`

  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <ul className="voices">
          {items.map((q) => {
            const photo = picture(q.photo, 'thumb')
            return (
              <li key={q.id ?? q.name}>
                <blockquote className="voices__quote">{q.quote}</blockquote>
                <figure className="voices__who">
                  {photo ? (
                    <Image src={photo.src} width={48} height={48} alt="" className="voices__photo" />
                  ) : (
                    <span className="reviews__initial" aria-hidden="true">
                      {q.name.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  <figcaption>
                    <strong>{q.name}</strong>
                    {q.role && <span>{q.role}</span>}
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

async function VacanciesBlock({ block, site, index }: { block: Of<'vacancies'>; site: Site; index: number }) {
  const d = t(site.locale)
  const c = d.careers
  const jobs = await getJobs(site)
  const id = `vacancies-${index}`
  const items = jobs.map((j) => ({
    slug: j.slug ?? '',
    title: j.title,
    href: localePath(`/careers/${j.slug}`, site.locale),
    team: j.team ?? null,
    summary: j.summary ?? null,
    experience: j.experience ?? null,
    employment: c.employments[j.employment] ?? j.employment,
    workplace: { key: j.workplace, label: c.workplaces[j.workplace] ?? j.workplace },
    locations: (j.locations ?? []).map((l) => ({ key: l, label: c.emirates[l] ?? l })),
  }))

  return (
    <section id="vacancies" className="section section--stone" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        {items.length > 0 ? (
          <VacancyList
            items={items}
            labels={{
              filters: c.filters,
              all: c.all,
              team: c.team,
              location: c.location,
              workplace: c.workplace,
              experience: c.experience,
              employment: c.employment,
              count: c.count,
              clear: c.clear,
              noMatch: c.noMatch,
            }}
          />
        ) : (
          <div className="vacancies__none">
            <p className="display">{block.emptyText || c.noneOpen}</p>
            <p>{c.noneOpenBody}</p>
            <a className="btn btn--action" href="#apply">
              {c.sendCv}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}

function ProcessBlock({ block, index }: { block: Of<'process'>; index: number }) {
  const steps = block.steps ?? []
  if (!steps.length) return null
  const id = `process-${index}`

  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <ol className="steps" style={{ '--steps': steps.length } as React.CSSProperties}>
          {steps.map((s, i) => (
            <li key={s.id ?? s.title}>
              <span className="steps__no" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="steps__title">{s.title}</h3>
              {s.text && <p className="steps__text">{s.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

async function ApplicationBlock({ block, site, index }: { block: Of<'application'>; site: Site; index: number }) {
  const d = t(site.locale)
  const c = d.careers
  const jobs = await getJobs(site)
  const id = `apply-${index}`
  const photo = picture(block.portrait, 'card')
  const name = site.brand?.siteName ?? site.tenant.name

  return (
    <section id="apply" className="section section--stone" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <div className={photo ? 'apply apply--photo' : 'apply'}>
          {photo && (
            <figure className="apply__plate">
              <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 960px) 100vw, 40vw" />
            </figure>
          )}
          <div className="apply__form">
            <ApplicationForm
              locale={site.locale}
              jobs={jobs.map((j) => ({ slug: j.slug ?? '', title: j.title }))}
              labels={{ ...c.form, consent: c.form.consent(name) }}
              privacyHref={privacyHref(site)}
              privacyLabel={d.form.privacy}
              successMessage={block.successMessage}
              submitLabel={block.submitLabel}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

/** `project` is set on a campaign page: its sections read their facts from it. */
/** `after` slots extra content under the first block of a type, or at the end when the page has none. */
export async function Blocks({
  blocks,
  site,
  project = null,
  after,
}: {
  blocks: Page['layout']
  site: Site
  project?: Project | null
  after?: { blockType: Block['blockType']; node: ReactNode }
}) {
  const visible = (blocks ?? []).filter((b) => !b.hidden)
  const found = after ? visible.findIndex((b) => b.blockType === after.blockType) : -1
  const slot = found < 0 ? visible.length - 1 : found
  const rendered = visible.map((block, i) => {
    if (isCampaignBlock(block)) return <CampaignSection key={i} block={block} project={project} site={site} index={i} />
    switch (block.blockType) {
      case 'hero':
        return <HeroBlock key={i} block={block} site={site} index={i} />
      case 'projectGrid':
        return <ProjectGridBlock key={i} block={block} site={site} index={i} />
      case 'areaTiles':
        return <AreaTilesBlock key={i} block={block} site={site} index={i} />
      case 'stats':
        return <StatsBlock key={i} block={block} site={site} index={i} />
      case 'reviews':
        return <ReviewsBlock key={i} block={block} site={site} index={i} />
      case 'logos':
        return <LogosBlock key={i} block={block} site={site} index={i} />
      case 'richText':
        return <RichTextBlock key={i} block={block} index={i} />
      case 'keyFacts':
        return <KeyFactsBlock key={i} block={block} index={i} />
      case 'faq':
        return <FAQBlock key={i} block={block} index={i} />
      case 'cta':
        return <CTABlock key={i} block={block} site={site} index={i} />
      case 'video':
        return <VideoBlockView key={i} block={block} site={site} index={i} />
      case 'imageBand':
        return <ImageBandBlock key={i} block={block} site={site} index={i} />
      case 'gallery':
        return <GalleryBlock key={i} block={block} index={i} />
      case 'team':
        return <TeamBlock key={i} block={block} site={site} index={i} />
      case 'contactDetails':
        return <ContactDetailsBlock key={i} block={block} site={site} index={i} />
      case 'leadForm':
        return <LeadFormBlock key={i} block={block} site={site} index={i} project={project} />
      case 'features':
        return <FeaturesBlock key={i} block={block} index={i} />
      case 'quotes':
        return <QuotesBlock key={i} block={block} index={i} />
      case 'vacancies':
        return <VacanciesBlock key={i} block={block} site={site} index={i} />
      case 'process':
        return <ProcessBlock key={i} block={block} index={i} />
      case 'application':
        return <ApplicationBlock key={i} block={block} site={site} index={i} />
      default:
        return null
    }
  })
  if (after) rendered.splice(slot + 1, 0, <Fragment key="after">{after.node}</Fragment>)
  return <>{rendered}</>
}
