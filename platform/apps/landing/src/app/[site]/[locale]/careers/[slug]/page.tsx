import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ApplicationForm } from '@/components/ApplicationForm'
import { Footer } from '@/components/Footer'
import { ArrowIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { Masthead } from '@/components/Masthead'
import { localePath, privacyHref } from '@/components/links'
import { RichText } from '@/components/RichText'
import { t } from '@/lib/i18n'
import { breadcrumbs, jobSchema, metadata as buildMetadata } from '@/lib/seo'
import { getJob, getJobs, getSite } from '@/lib/site'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale; slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const job = await getJob(site, slug)
  if (!job) return {}
  const d = t(locale)
  return buildMetadata(site, `/careers/${slug}`, job.meta, {
    title: `${job.title} | ${d.careers.title}`,
    description: job.summary,
  })
}

export default async function Job({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const [job, jobs] = await Promise.all([getJob(site, slug), getJobs(site)])
  if (!job) notFound()
  const d = t(locale)
  const c = d.careers
  const name = site.brand?.siteName ?? site.tenant.name
  const where = (job.locations ?? []).map((l) => c.emirates[l] ?? l).join(' · ')
  const facts = [
    { label: c.team, value: job.team },
    { label: c.experience, value: job.experience },
    { label: c.location, value: where },
    { label: c.workplace, value: c.workplaces[job.workplace] ?? job.workplace },
    { label: c.employment, value: c.employments[job.employment] ?? job.employment },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value))

  return (
    <>
      <Masthead site={site} altPath={`/careers/${slug}`} />
      <main id="main">
        <section className="section" aria-labelledby="job-title">
          <div className="wrap job">
            <header className="job__head">
              <Link className="job__back" href={localePath('/careers', locale)}>
                <ArrowIcon />
                {c.allRoles}
              </Link>
              <h1 id="job-title" className="section__title display">
                {job.title}
              </h1>
              {job.summary && <p className="section__intro">{job.summary}</p>}
            </header>
            <div className="deck">
              <div className="deck__main">
                <h2 className="job__sub">{c.aboutRole}</h2>
                <RichText value={job.description} className="perf" />
              </div>
              <aside className="sheet job__sheet" aria-label={job.title}>
                <dl className="job__facts">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt className="label">{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <a className="btn btn--action" href="#apply">
                  {c.apply}
                </a>
              </aside>
            </div>
          </div>
        </section>
        <section id="apply" className="section section--stone" aria-labelledby="apply-title">
          <div className="wrap">
            <div className="section__head">
              <h2 id="apply-title" className="section__title display">
                {c.apply}
              </h2>
            </div>
            <div className="apply">
              <div className="apply__form">
                <ApplicationForm
                  locale={locale}
                  jobs={jobs.map((j) => ({ slug: j.slug ?? '', title: j.title }))}
                  job={slug}
                  labels={{ ...c.form, consent: c.form.consent(name) }}
                  privacyHref={privacyHref(site)}
                  privacyLabel={d.form.privacy}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer site={site} />
      <JsonLd
        data={[
          breadcrumbs(site, [
            { name: d.home, path: '/' },
            { name: c.title, path: '/careers' },
            { name: job.title, path: `/careers/${slug}` },
          ]),
          jobSchema(site, job),
        ]}
      />
    </>
  )
}
