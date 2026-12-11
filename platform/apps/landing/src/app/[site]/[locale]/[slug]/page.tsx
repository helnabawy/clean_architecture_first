import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { Blocks } from '@/components/Blocks'
import { CampaignBar, CampaignMasthead } from '@/components/campaign/CampaignChrome'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { plain } from '@/components/TwoTone'
import { brochureHref, findOne, tags } from '@/lib/cms'
import { rel } from '@/lib/format'
import { t } from '@/lib/i18n'
import { breadcrumbs, faqSchema, metadata as buildMetadata, projectSchema } from '@/lib/seo'
import { getProject, getSite, pageOpts, type Site } from '@/lib/site'
import type { Locale, Page, Project } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale; slug: string }>

async function getPage(site: Site, slug: string) {
  if (slug === 'home') return null
  const opts = pageOpts(site, 'pages')
  return findOne<Page>(
    'pages',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: slug } }] }, depth: 2 },
    { ...opts, tags: [tags.doc(site.tenant.id, 'pages', slug), ...opts.tags] },
  )
}

/** A campaign page sells one project; its sections are filled from that project at full depth. */
async function campaignProject(site: Site, page: Page): Promise<Project | null> {
  if (page.template !== 'campaign') return null
  const slug = rel<Project>(page.project)?.slug
  return slug ? getProject(site, slug) : null
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const page = await getPage(site, slug)
  if (!page) return {}
  const project = await campaignProject(site, page)
  return buildMetadata(site, `/${slug}`, page.meta, {
    title: page.title,
    description: project?.summary,
    image: project?.cover,
  })
}

/** Any page an editor builds from sections: About, Contact, Privacy, Terms… and project campaigns. */
export default async function CMSPage({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const page = await getPage(site, slug)
  if (!page) notFound()

  const project = await campaignProject(site, page)
  if (project) return <CampaignPage site={site} page={page} project={project} slug={slug} />

  const first = page.layout?.[0]
  /* A page that opens on a hero, or on a headed text section (which then sets the h1), needs no title band. */
  const opensWithTitle = first?.blockType === 'hero' || (first?.blockType === 'richText' && Boolean(first.heading))

  return (
    <>
      <Masthead site={site} altPath={`/${slug}`} />
      <main id="main">
        {!opensWithTitle && (
          <section className="section section--stone">
            <div className="wrap">
              <h1 className="section__title display">{page.title}</h1>
            </div>
          </section>
        )}
        <Blocks blocks={page.layout} site={site} />
      </main>
      <Footer site={site} />
    </>
  )
}

function CampaignPage({ site, page, project, slug }: { site: Site; page: Page; project: Project; slug: string }) {
  const d = t(site.locale)
  const opensWithTitle = page.layout?.find((b) => !b.hidden)?.blockType === 'projectHero'
  /* The project's own colour grounds the deep bands, scoped to this page like WhatsApp's green to its button. */
  const paint = project.paint ? ({ '--color-deep': project.paint } as CSSProperties) : undefined
  const faqs = [
    ...(page.layout ?? []).flatMap((b) => (b.blockType === 'faq' && !b.hidden ? (b.items ?? []) : [])),
  ]
  const trail = [
    { name: d.home, path: '/' },
    { name: plain(page.title), path: `/${slug}` },
  ]

  return (
    <div className="campaign" style={paint}>
      <CampaignMasthead site={site} altPath={`/${slug}`} projectName={project.title} />
      <main id="main">
        {!opensWithTitle && (
          <section className="section section--stone">
            <div className="wrap">
              <h1 className="section__title display">{page.title}</h1>
            </div>
          </section>
        )}
        <Blocks
          blocks={page.layout}
          site={site}
          project={project}
          after={{
            blockType: 'paymentPlan',
            node: (
              <aside className="cp-legal wrap" aria-label={d.permit}>
                {project.permitNumber && <p dir="auto">{d.campaign.permitNote(project.permitNumber)}</p>}
                {project.projectNumber && <p dir="auto">{d.campaign.projectNote(project.projectNumber)}</p>}
                <p>{d.campaign.disclaimer}</p>
                <p>
                  <Link href={localePath(`/projects/${project.slug}`, site.locale)}>{d.campaign.projectPage}</Link>
                </p>
              </aside>
            ),
          }}
        />
      </main>
      <Footer site={site} popup={false} />
      <CampaignBar site={site} projectName={project.title} hasBrochure={Boolean(brochureHref(project))} />
      <JsonLd
        data={[
          projectSchema(site, project),
          breadcrumbs(site, trail),
          ...(faqSchema(faqs.length ? faqs : project.faqs) ? [faqSchema(faqs.length ? faqs : project.faqs)!] : []),
        ]}
      />
    </div>
  )
}
