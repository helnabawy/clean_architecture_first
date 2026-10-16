import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Discussion, type CommentView } from '@/components/Discussion'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { PostCards, topicHref } from '@/components/PostCards'
import { RichText } from '@/components/RichText'
import { Share } from '@/components/Share'
import { postCover } from '@/components/view'
import { t } from '@/lib/i18n'
import { rel } from '@/lib/format'
import { breadcrumbs, faqSchema, metadata as buildMetadata, postSchema, url } from '@/lib/seo'
import { getComments, getPost, getPosts, getSite } from '@/lib/site'
import type { Agent, Category, Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale; slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const p = await getPost(site, slug)
  if (!p) return {}
  return buildMetadata(site, `/blog/${slug}`, p.meta, { title: p.title, description: p.excerpt, image: p.cover })
}

export default async function PostPage({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const p = await getPost(site, slug)
  if (!p) notFound()

  const d = t(locale)
  const cover = postCover(p)
  const [more, approved] = await Promise.all([getPosts(site, { id: { not_equals: p.id } }, 3), getComments(site, p.id)])
  const author = rel<Agent>(p.author)
  const categories = (p.categories ?? []).map((c) => rel<Category>(c)).filter((c): c is Category => Boolean(c?.slug))
  const comments: CommentView[] = approved.map((c) => ({
    id: c.id,
    parent: typeof c.parent === 'object' ? (c.parent?.id ?? null) : (c.parent ?? null),
    author: c.authorName,
    website: c.website ?? null,
    body: c.body,
    fromTeam: Boolean(c.fromTeam),
    date: c.createdAt,
    dateLabel: d.postDate(c.createdAt),
  }))
  const open = p.allowComments !== false
  const trail = [
    { name: d.home, path: '/' },
    { name: d.blog, path: '/blog' },
    { name: p.title, path: `/blog/${p.slug}` },
  ]

  return (
    <>
      <Masthead site={site} altPath={`/blog/${p.slug}`} />
      <main id="main">
        <article className="section article" aria-labelledby="post-title">
          <div className="wrap article__wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <ol>
                {trail.map((c, i) => (
                  <li key={c.path}>
                    {i < trail.length - 1 ? <Link href={localePath(c.path, locale)}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
                  </li>
                ))}
              </ol>
            </nav>
            <h1 id="post-title" className="article__title display">
              {p.title}
            </h1>
            <ul className="article__meta">
              {author?.name && <li>{d.postBy(author.name)}</li>}
              {p.publishedAt && (
                <li>
                  <time dateTime={p.publishedAt}>{d.postDate(p.publishedAt)}</time>
                </li>
              )}
              {categories.length > 0 && (
                <li>
                  <span className="visually-hidden">{d.postIn} </span>
                  {categories.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 && ', '}
                      <Link href={topicHref(c.slug!, locale)}>{c.title}</Link>
                    </span>
                  ))}
                </li>
              )}
              {(open || comments.length > 0) && (
                <li>
                  <a href="#comments">{d.comments.count(comments.length)}</a>
                </li>
              )}
            </ul>
            {p.excerpt && <p className="article__lede">{p.excerpt}</p>}
            {cover && (
              <figure className="article__cover">
                <Image src={cover.src} unoptimized={cover.remote} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 900px) 100vw, 760px" priority />
              </figure>
            )}
            <RichText value={p.content} className="perf article__body" />
            <Share url={url(site, `/blog/${p.slug}`)} title={p.title} image={cover?.src.startsWith('http') ? cover.src : null} locale={locale} />

            {(p.faqs?.length ?? 0) > 0 && (
              <section aria-labelledby="faq-title">
                <h2 id="faq-title" className="deck__title display">
                  {d.faq}
                </h2>
                <div className="faq">
                  {p.faqs!.map((f) => (
                    <details key={f.id ?? f.question}>
                      <summary>{f.question}</summary>
                      <p>{f.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {(p.sources?.length ?? 0) > 0 && (
              <section className="article__sources" aria-labelledby="sources-title">
                <h2 id="sources-title">{d.sources}</h2>
                <ol>
                  {p.sources!.map((src) => (
                    <li key={src.id ?? src.url}>
                      <a href={src.url} target="_blank" rel="noopener">
                        {src.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <Discussion comments={comments} post={p.slug} open={open} locale={locale} />
          </div>
        </article>

        {more.length > 0 && (
          <section className="section section--stone" aria-labelledby="more-title">
            <div className="wrap">
              <div className="section__head">
                <h2 id="more-title" className="section__title display">
                  {d.morePosts}
                </h2>
              </div>
              <PostCards posts={more} locale={locale} />
            </div>
          </section>
        )}
      </main>
      <Footer site={site} />
      <JsonLd data={[postSchema(site, p), breadcrumbs(site, trail), ...(faqSchema(p.faqs) ? [faqSchema(p.faqs)!] : [])]} />
    </>
  )
}
