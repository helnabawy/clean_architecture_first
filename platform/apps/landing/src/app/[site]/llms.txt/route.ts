import { siteDigest } from '@/lib/digest'
import { getSite } from '@/lib/site'

export const dynamic = 'force-dynamic'

/** llms.txt: the agency digest, for AI assistants. */
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const site = await getSite((await params).site, 'en')
  return new Response(await siteDigest(site), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
