/**
 * Adds the Our team and Careers pages, sample roles and their footer links to
 * La Maison without touching anything else. `pnpm seed:careers`
 */
import { getPayload } from 'payload'

import config from '@payload-config'
import { seedCareers, seedTeamPage } from './careers'

const payload = await getPayload({ config })
const tenant = (await payload.find({ collection: 'tenants', where: { slug: { equals: 'lamaison' } }, limit: 1, depth: 0 })).docs[0]
if (!tenant) {
  console.error('No lamaison tenant found. Run `pnpm seed` first.')
  process.exit(1)
}
await seedTeamPage(payload, tenant.id)
await seedCareers(payload, tenant.id)
process.exit(0)
