import type { Metadata } from 'next'

import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { Masthead } from '@/components/Masthead'
import { Mosaic } from '@/components/Mosaic'
import { localePath } from '@/components/links'
import { picture } from '@/components/view'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata, url } from '@/lib/seo'
import { getAreaProjectCounts, getAreas, getSite } from '@/lib/site'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const d = t(locale)
  return buildMetadata(site, '/areas', null, { title: d.allAreas, description: d.allAreasIntro })
}

export default async function Areas({ params }: { params: Params }) {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const d = t(locale)
  const [areas, counts] = await Promise.all([getAreas(site), getAreaProjectCounts(site)])

  return (
    <>
      <Masthead site={site} altPath="/areas" />
      <main id="main">
        <section className="section section--stone" aria-labelledby="areas-title">
          <div className="wrap">
            <div className="section__head">
              <h1 id="areas-title" className="section__title display">
                {d.allAreas}
              </h1>
              <p className="section__intro">{d.allAreasIntro}</p>
            </div>
            {areas.length > 0 ? (
              <Mosaic
                locale={locale}
                tiles={areas.map((a) => ({
                  id: a.id,
                  name: a.name,
                  href: localePath(`/areas/${a.slug}`, locale),
                  image: picture(a.cover, 'card'),
                  count: counts.get(a.id) ?? 0,
                }))}
              />
            ) : (
              <p>{d.noAreas}</p>
            )}
          </div>
        </section>
      </main>
      <Footer site={site} />
      <JsonLd
        data={[
          breadcrumbs(site, [
            { name: d.home, path: '/' },
            { name: d.areas, path: '/areas' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: d.allAreas,
            itemListElement: areas.map((a, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: a.name,
              url: url(site, `/areas/${a.slug}`),
            })),
          },
        ]}
      />
    </>
  )
}
