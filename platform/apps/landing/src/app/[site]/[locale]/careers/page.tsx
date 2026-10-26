import type { Metadata } from 'next'

import CMSPage, { generateMetadata as cmsMetadata } from '../[slug]/page'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>

/*
 * `careers/` holds the role pages (`careers/[slug]`), and a static folder takes
 * `/careers` itself away from the generic `[slug]` route. The index is still the
 * editor-built CMS page with the slug `careers`, so this renders exactly that.
 */
const asCareers = (params: Params) => params.then((p) => ({ ...p, slug: 'careers' }))

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return cmsMetadata({ params: asCareers(params) })
}

export default function Careers({ params }: { params: Params }) {
  return CMSPage({ params: asCareers(params) })
}
