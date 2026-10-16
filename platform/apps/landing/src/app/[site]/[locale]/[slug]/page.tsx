import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks } from '@/components/Blocks'
import { Footer } from '@/components/Footer'
import { Masthead } from '@/components/Masthead'
import { findOne, tags } from '@/lib/cms'
import { metadata as buildMetadata } from '@/lib/seo'
import { getSite, pageOpts, type Site } from '@/lib/site'
import type { Locale, Page } from '@/lib/types'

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

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const page = await getPage(site, slug)
  return page ? buildMetadata(site, `/${slug}`, page.meta, { title: page.title }) : {}
}

/** Any page an editor builds from sections: About, Contact, Privacy, Terms… */
export default async function CMSPage({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const page = await getPage(site, slug)
  if (!page) notFound()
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
