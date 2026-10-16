import type { Metadata } from 'next'

import { Blocks } from '@/components/Blocks'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { Masthead } from '@/components/Masthead'
import { PostCards } from '@/components/PostCards'
import { findOne, tags } from '@/lib/cms'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getPosts, getSite, pageOpts, type Site } from '@/lib/site'
import type { Locale, Page } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>

/**
 * The blog index's own copy lives in a CMS page with the slug `blog`: its title
 * heads the list, its SEO description doubles as the intro, and any sections
 * an editor adds render below the articles. Without that page the index still
 * works on the dictionary's defaults.
 */
async function getBlogPage(site: Site) {
  const opts = pageOpts(site, 'pages')
  return findOne<Page>(
    'pages',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: 'blog' } }] }, depth: 2 },
    { ...opts, tags: [tags.doc(site.tenant.id, 'pages', 'blog'), ...opts.tags] },
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const page = await getBlogPage(site)
  const d = t(locale)
  return buildMetadata(site, '/blog', page?.meta, { title: page?.title ?? d.blog, description: d.blogIntro })
}

export default async function Blog({ params }: { params: Params }) {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const d = t(locale)
  const [page, posts] = await Promise.all([getBlogPage(site), getPosts(site)])

  return (
    <>
      <Masthead site={site} altPath="/blog" />
      <main id="main">
        <section className="section section--stone" aria-labelledby="blog-title">
          <div className="wrap">
            <div className="section__head">
              <h1 id="blog-title" className="section__title display">
                {page?.title ?? d.blog}
              </h1>
              <p className="section__intro">{page?.meta?.description || d.blogIntro}</p>
            </div>
            {posts.length > 0 ? <PostCards posts={posts} locale={locale} /> : <p>{d.noPosts}</p>}
          </div>
        </section>
        {page && <Blocks blocks={page.layout} site={site} />}
      </main>
      <Footer site={site} />
      <JsonLd
        data={breadcrumbs(site, [
          { name: d.home, path: '/' },
          { name: page?.title ?? d.blog, path: '/blog' },
        ])}
      />
    </>
  )
}
