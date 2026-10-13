import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'

import { getAltAreaNames, getAltTitles, getAreas, getProjects, type Site } from '@/lib/site'
import { t } from '@/lib/i18n'
import { rel } from '@/lib/format'
import type { Area, Developer, Page, Project } from '@/lib/types'
import { Advisor } from './Advisor'
import { ExclusivesHull } from './ExclusivesHull'
import { hrefFor, localePath } from './links'
import { Mooring } from './Mooring'
import { RichText } from './RichText'
import { picture, projectView } from './view'

type Block = NonNullable<Page['layout']>[number]
type Of<T extends Block['blockType']> = Extract<Block, { blockType: T }>

function SectionHead({ id, heading, intro }: { id: string; heading?: string | null; intro?: string | null }) {
  if (!heading && !intro) return null
  return (
    <div className="section__head">
      {heading && (
        <h2 id={id} className="section__title sign">
          {heading}
        </h2>
      )}
      {intro && <p className="section__intro">{intro}</p>}
    </div>
  )
}

async function HeroBlock({ block, site }: { block: Of<'hero'>; site: Site }) {
  const d = t(site.locale)
  const picked = (block.exclusives ?? []).map((p) => rel<Project>(p)).filter((p): p is Project => Boolean(p))
  const projects = picked.length ? picked : await getProjects(site, { exclusive: { equals: true } }, 5, 'createdAt')
  if (!projects.length) return null
  const alt = await getAltTitles(site, projects.map((p) => p.id))
  const items = projects.map((p) => projectView(p, site, { altTitle: alt.get(p.id) }))
  return (
    <ExclusivesHull
      items={items}
      labels={{
        title: `${site.brand?.legalName ?? site.brand?.siteName ?? site.tenant.name}: ${block.heading || d.exclusives}`,
        exclusives: d.exclusives,
        openProject: d.openProject,
        whatsapp: d.whatsapp,
        render: site.locale === 'ar' ? 'صورة توضيحية من المطوّر' : 'Developer render',
        show: items.map((i) => d.showExclusive(i.name)),
      }}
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
    projects = await getProjects(site, and.length ? { and } : {}, f.limit ?? 6)
  }
  if (!projects.length) return null
  const id = `projects-${index}`
  return (
    <section className="section water" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <Mooring items={projects.map((p) => projectView(p, site))} labels={{ plan: t(site.locale).plan, size: t(site.locale).size }} />
        <p style={{ marginBlockStart: 32 }}>
          <Link className="btn btn--line" href={localePath('/projects', site.locale)}>
            {d.viewAllProjects}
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
  const id = `islands-${index}`
  return (
    <section id="islands" className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <ul className="islands">
          {areas.map((a) => {
            const here = projects.filter((p) => (typeof p.area === 'object' ? p.area?.id : p.area) === a.id)
            const altName = alt.get(a.id)
            return (
              <li key={a.id} className="island painted" style={{ '--paint': a.paint ?? undefined } as CSSProperties}>
                <div className="island__names">
                  <h3 className="island__name sign">{a.name}</h3>
                  {altName && altName !== a.name && (
                    <p className="island__alt" lang={site.locale === 'en' ? 'ar' : 'en'}>
                      {altName}
                    </p>
                  )}
                </div>
                <div className="island__count">
                  <span className="figures">{String(here.length).padStart(2, '0')}</span>
                  <span className="label">{d.projects}</span>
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
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** Company facts as a register line at reading size, never as big-number tiles. */
export function FactsLine({ facts }: { facts: { id?: string | null; label: string; value: string }[] | null | undefined }) {
  if (!facts?.length) return null
  return (
    <dl className="factsline">
      {facts.map((f) => (
        <div key={f.id ?? f.label}>
          <dt>{f.label}</dt>
          <dd className="figures">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function StatsBlock({ block, site }: { block: Of<'stats'>; site: Site }) {
  const facts = block.useBrandFacts ? site.brand?.facts : block.items
  if (!facts?.length) return null
  return (
    <section className="section section--tight">
      <div className="wrap">
        {block.heading && <h2 className="section__title sign">{block.heading}</h2>}
        <FactsLine facts={facts} />
      </div>
    </section>
  )
}

function LogosBlock({ block, index }: { block: Of<'logos'>; index: number }) {
  const devs = (block.developers ?? []).map((d) => rel<Developer>(d)).filter((d): d is Developer => Boolean(d))
  if (!devs.length) return null
  const id = `developers-${index}`
  return (
    <section className="section" aria-labelledby={block.heading ? id : undefined}>
      <div className="wrap">
        <SectionHead id={id} heading={block.heading} intro={block.intro} />
        <ul className="roll">
          {devs.map((d) => {
            const logo = picture(d.logo, 'thumb')
            return (
              <li key={d.id}>
                {logo ? <Image src={logo.src} width={logo.width} height={logo.height} alt={d.name} style={{ height: 40, width: 'auto' }} /> : d.name}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function RichTextBlock({ block, index }: { block: Of<'richText'>; index: number }) {
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead id={`text-${index}`} heading={block.heading} intro={block.intro} />
        <RichText value={block.content} />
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

function CTABlock({ block, site }: { block: Of<'cta'>; site: Site }) {
  const actions = (block.actions ?? [])
    .map((a) => ({ label: a.link?.label, href: hrefFor(a.link, site.locale, site.brand?.whatsapp) }))
    .filter((a): a is { label: string; href: string } => Boolean(a.label && a.href))
  return (
    <section className="section painted">
      <div className="wrap section__head">
        {block.heading && <h2 className="section__title sign">{block.heading}</h2>}
        <div style={{ display: 'grid', gap: 20 }}>
          {block.intro && <p className="section__intro">{block.intro}</p>}
          <div className="hull__actions">
            {actions.map((a, i) => (
              <Link key={a.href} className={`btn ${i === 0 ? 'btn--action' : 'btn--line'}`} href={a.href}>
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export async function Blocks({ blocks, site }: { blocks: Page['layout']; site: Site }) {
  const d = t(site.locale)
  const visible = (blocks ?? []).filter((b) => !b.hidden)
  return (
    <>
      {visible.map((block, i) => {
        switch (block.blockType) {
          case 'hero':
            return block.variant === 'exclusives' || !block.heading ? (
              <HeroBlock key={i} block={block} site={site} />
            ) : (
              <section key={i} className="hull painted">
                <div className="wrap hull__grid">
                  <h1 className="hull__name sign">{block.heading}</h1>
                  {block.subheading && (
                    <div className="hull__copy">
                      <p className="hull__summary">{block.subheading}</p>
                    </div>
                  )}
                </div>
              </section>
            )
          case 'projectGrid':
            return <ProjectGridBlock key={i} block={block} site={site} index={i} />
          case 'areaTiles':
            return <AreaTilesBlock key={i} block={block} site={site} index={i} />
          case 'stats':
            return <StatsBlock key={i} block={block} site={site} />
          case 'logos':
            return <LogosBlock key={i} block={block} index={i} />
          case 'richText':
            return <RichTextBlock key={i} block={block} index={i} />
          case 'faq':
            return <FAQBlock key={i} block={block} index={i} />
          case 'cta':
            return <CTABlock key={i} block={block} site={site} />
          case 'leadForm':
            return (
              <Advisor
                key={i}
                site={site}
                heading={block.heading || d.whatsapp}
                intro={block.intro}
                intent={block.intent ?? 'consultation'}
                submitLabel={block.submitLabel}
                successMessage={block.successMessage}
                facts={site.brand?.facts}
              />
            )
          default:
            return null
        }
      })}
    </>
  )
}
