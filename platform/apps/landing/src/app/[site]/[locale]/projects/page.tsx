import type { Metadata } from 'next'

import { Footer } from '@/components/Footer'
import { Gunwale } from '@/components/Gunwale'
import { JsonLd } from '@/components/JsonLd'
import { Mooring } from '@/components/Mooring'
import { projectView } from '@/components/view'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getProjects, getSite } from '@/lib/site'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const d = t(locale)
  return buildMetadata(site, '/projects', null, { title: d.allProjects, description: d.allProjectsIntro })
}

export default async function Projects({ params }: { params: Params }) {
  const { site: s, locale } = await params
  const site = await getSite(s, locale)
  const d = t(locale)
  const projects = await getProjects(site)

  return (
    <>
      <Gunwale site={site} altPath="/projects" />
      <main id="main">
        <section className="section water" aria-labelledby="projects-title">
          <div className="wrap">
            <div className="section__head">
              <h1 id="projects-title" className="section__title sign">
                {d.allProjects}
              </h1>
              <p className="section__intro">{d.allProjectsIntro}</p>
            </div>
            <Mooring items={projects.map((p) => projectView(p, site))} labels={{ plan: d.plan, size: d.size }} />
          </div>
        </section>
      </main>
      <Footer site={site} />
      <JsonLd
        data={breadcrumbs(site, [
          { name: d.home, path: '/' },
          { name: d.projects, path: '/projects' },
        ])}
      />
    </>
  )
}
