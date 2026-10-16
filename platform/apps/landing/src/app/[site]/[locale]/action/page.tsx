import { permanentRedirect } from 'next/navigation'

import { localePath } from '@/components/links'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>

/** /action on its own lists nothing, so it lands on properties for sale. */
export default async function ActionIndex({ params }: { params: Params }) {
  const { locale } = await params
  permanentRedirect(localePath('/action/buy', locale))
}
