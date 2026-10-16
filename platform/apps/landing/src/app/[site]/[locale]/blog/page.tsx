import type { Metadata } from 'next'

import { Blocks } from '@/components/Blocks'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { Masthead } from '@/components/Masthead'
import { PostCards, PostFeature, postTags, TopicFilter } from '@/components/PostCards'
import { TwoTone } from '@/components/TwoTone'
import { findOne, tags } from '@/lib/cms'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getPosts, getSite, pageOpts, type Site } from '@/lib/site'
import type { Category, Locale, Page, Post } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>
type Query = Promise<{ category?: string }>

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

/** Every topic the posts are filed under, the busiest first. */
function topicsOf(posts: Post[]): Category[] {
  const seen = new Map<string, { topic: Category; count: number }>()
  for (const p of posts)
    for (const c of postTags(p)) {
      const hit = seen.get(c.slug)
      if (hit) hit.count++
      else seen.set(c.slug, { topic: c, count: 1 })
    }
  return [...seen.values()].sort((a, b) => b.count - a.count).map((x) => x.topic)
}

export default async function Blog({ params, searchParams }: { params: Params; searchParams: Query }) {
  const { site: s, locale } = await params
  const { category } = await searchParams
  const site = await getSite(s, locale)
  const d = t(locale)
  const [page, all] = await Promise.all([getBlogPage(site), getPosts(site)])
  const topics = topicsOf(all)
  // Only topics that hold an article exist here, so an unknown slug falls back to every post.
  const active = topics.find((c) => c.slug === category)
  const posts = active ? all.filter((p) => postTags(p).some((c) => c.slug === active.slug)) : all
  // Posts arrive newest first, so the lead story is simply the head of the list.
  const [lead, ...rest] = posts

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
            <TopicFilter topics={topics} current={active?.slug} locale={locale} />
            {active && (
              <h2 className="visually-hidden" aria-live="polite">
                {active.title}
              </h2>
            )}
            {lead ? <PostFeature post={lead} locale={locale} /> : <p className="blog__empty">{d.noPosts}</p>}
            {rest.length > 0 && (
              <section className="blog__recent" aria-labelledby="recent-title">
                <h2 id="recent-title" className="blog__recent-title">
                  <TwoTone text={d.recentPosts} />
                </h2>
                <PostCards posts={rest} locale={locale} />
              </section>
            )}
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
