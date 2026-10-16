import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { PostCards } from '@/components/PostCards'
import { RichText } from '@/components/RichText'
import { postCover } from '@/components/view'
import { t } from '@/lib/i18n'
import { breadcrumbs, faqSchema, metadata as buildMetadata, postSchema } from '@/lib/seo'
import { getPost, getPosts, getSite } from '@/lib/site'
import type { Locale } from '@/lib/types'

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
  const more = await getPosts(site, { id: { not_equals: p.id } }, 3)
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
            {p.publishedAt && (
              <time className="article__date" dateTime={p.publishedAt}>
                {d.postDate(p.publishedAt)}
              </time>
            )}
            <h1 id="post-title" className="article__title display">
              {p.title}
            </h1>
            {p.excerpt && <p className="article__lede">{p.excerpt}</p>}
            {cover && (
              <figure className="article__cover">
                <Image src={cover.src} unoptimized={cover.remote} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 900px) 100vw, 760px" priority />
              </figure>
            )}
            <RichText value={p.content} className="perf article__body" />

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
