import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks } from '@/components/Blocks'
import { DeveloperCards } from '@/components/DeveloperCards'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { Masthead } from '@/components/Masthead'
import { Pager } from '@/components/Pager'
import { findOne, tags } from '@/lib/cms'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata, url } from '@/lib/seo'
import { DEVELOPERS_PER_PAGE, getDeveloperPage, getProjectCounts, getSite, pageOpts, type Site } from '@/lib/site'
import type { Locale, Page } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>
type Query = Promise<{ page?: string }>

/** `?page=` as a whole page number; anything else reads as the first page. */
const pageOf = (raw?: string) => (raw && /^[1-9]\d*$/.test(raw) ? Number(raw) : 1)

/**
 * As with the blog, the index's own copy lives in a CMS page with the slug
 * `developers`: its title heads the list, its SEO description doubles as the
 * intro, and any sections an editor adds (a guide to choosing a developer, a
 * consultation form) render below the register.
 */
async function getDevelopersPage(site: Site) {
  const opts = pageOpts(site, 'pages')
  return findOne<Page>(
    'pages',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: 'developers' } }] }, depth: 2 },
    { ...opts, tags: [tags.doc(site.tenant.id, 'pages', 'developers'), ...opts.tags] },
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const page = await getDevelopersPage(site)
  const d = t(locale)
  return buildMetadata(site, '/developers', page?.meta, { title: page?.title ?? d.allDevelopers, description: d.developersIntro })
}

export default async function Developers({ params, searchParams }: { params: Params; searchParams: Query }) {
  const { site: s, locale } = await params
  const current = pageOf((await searchParams).page)
  const site = await getSite(s, locale)
  const d = t(locale)
  const [page, list, counts] = await Promise.all([getDevelopersPage(site), getDeveloperPage(site, current), getProjectCounts(site)])
  // Past the last page there is nothing to list.
  if (current > 1 && current > list.totalPages) notFound()
  const developers = list.docs
  const title = page?.title ?? d.allDevelopers

  return (
    <>
      <Masthead site={site} altPath="/developers" />
      <main id="main">
        <section className="section section--stone" aria-labelledby="developers-title">
          <div className="wrap">
            <div className="section__head">
              <h1 id="developers-title" className="section__title display">
                {title}
              </h1>
              <p className="section__intro">{page?.meta?.description || d.developersIntro}</p>
            </div>
            {developers.length > 0 ? <DeveloperCards developers={developers} counts={counts} locale={locale} /> : <p>{d.noDevelopers}</p>}
            <Pager path="/developers" page={list.page} totalPages={list.totalPages} locale={locale} />
          </div>
        </section>
        {page && <Blocks blocks={page.layout} site={site} />}
      </main>
      <Footer site={site} />
      <JsonLd
        data={[
          breadcrumbs(site, [
            { name: d.home, path: '/' },
            { name: title, path: '/developers' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: title,
            itemListElement: developers.map((dev, i) => ({
              '@type': 'ListItem',
              position: (list.page - 1) * DEVELOPERS_PER_PAGE + i + 1,
              name: dev.name,
              url: url(site, `/developers/${dev.slug}`),
            })),
          },
        ]}
      />
    </>
  )
}
