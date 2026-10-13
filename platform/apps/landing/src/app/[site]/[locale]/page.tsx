import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks } from '@/components/Blocks'
import { Footer } from '@/components/Footer'
import { Masthead } from '@/components/Masthead'
import { findOne, tags } from '@/lib/cms'
import { metadata as buildMetadata } from '@/lib/seo'
import { getSite, pageOpts, type Site } from '@/lib/site'
import type { Locale, Page } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>

async function getHome(site: Site) {
  const opts = pageOpts(site, 'pages')
  return findOne<Page>(
    'pages',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: 'home' } }] }, depth: 2 },
    { ...opts, tags: [tags.doc(site.tenant.id, 'pages', 'home'), ...opts.tags] },
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const page = await getHome(site)
  return buildMetadata(site, '/', page?.meta, {
    title: site.brand?.tagline ?? site.brand?.siteName ?? site.tenant.name,
    description: site.brand?.description,
  })
}

export default async function Home({ params }: { params: Params }) {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const page = await getHome(site)
  if (!page) notFound()

  return (
    <>
      <Masthead site={site} altPath="/" />
      <main id="main">
        <Blocks blocks={page.layout} site={site} />
      </main>
      <Footer site={site} />
    </>
  )
}
