/**
 * Original copy for imported projects, written only from their facts (developer,
 * area, types, sizes, price, handover, payment plan, amenities, nearby places).
 * None of the source site's prose is reused.
 */

export type ProjectFacts = {
  title: string
  developer: string
  area: string
  types: string[]
  beds: [number, number] | null
  size: [number, number] | null
  price: number | null
  handover: string | null
  ready: boolean
  /** [percent, label] */
  plan: [number, string][]
  /** [bedrooms, size sq ft, price AED, kind] */
  units: [number | null, number | null, number | null, string | null][]
  amenities: string[]
  /** [place, minutes, mode] */
  nearby: [string, number, 'drive' | 'walk'][]
}

const PLURAL: Record<string, string> = {
  apartment: 'apartments',
  villa: 'villas',
  townhouse: 'townhouses',
  penthouse: 'penthouses',
  duplex: 'duplexes',
  plot: 'plots',
  office: 'offices',
  retail: 'retail units',
}

const AMENITY: Record<string, string> = {
  pool: 'a swimming pool',
  gym: 'a gym',
  'beach-access': 'beach access',
  golf: 'a golf course',
  parks: 'parks and landscaped gardens',
  'kids-play': "children's play areas",
  retail: 'shops and restaurants',
  clubhouse: 'a clubhouse',
  concierge: 'a concierge',
  'covered-parking': 'covered parking',
  'smart-home': 'smart-home features',
  'sea-view': 'sea views',
  marina: 'a marina',
  'schools-nearby': 'schools nearby',
  'mosque-nearby': 'a mosque nearby',
  'jogging-track': 'a jogging track',
}

const list = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const aed = (n: number) =>
  n >= 1_000_000 ? `AED ${+(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `AED ${Math.round(n / 1_000)}K` : `AED ${n}`

const sqft = (n: number) => `${n.toLocaleString('en-US')} sq ft`

/** Islands take "on" (on Yas Island), everywhere else "in" (in Masdar City). */
const at = (area: string) => `${/island|yas|saadiyat|reem|ramhan|jubail|hudayriyat|nurai|fahid/i.test(area) ? 'on' : 'in'} ${area}`

const kinds = (types: string[]) => list(types.map((t) => PLURAL[t] ?? `${t}s`)) || 'homes'

/** "studio to 3-bedroom", "1 to 3-bedroom", "4-bedroom" */
function bedrooms(beds: [number, number] | null): string | null {
  if (!beds) return null
  const one = (n: number) => (n === 0 ? 'studio' : `${n}-bedroom`)
  if (beds[0] === beds[1]) return one(beds[0])
  return beds[0] === 0 ? `studio to ${beds[1]}-bedroom` : `${beds[0]} to ${beds[1]}-bedroom`
}

/** Standard milestone names, so plan rows read the same on every project. */
export function planLabel(plan: [number, string][], i: number) {
  const l = plan[i]![1].toLowerCase()
  if (/post/.test(l)) return 'After handover'
  if (/down|booking|deposit|signing/.test(l)) return 'On booking'
  if (/construct|install/.test(l)) return 'During construction'
  if (/handover|completion/.test(l)) return 'On handover'
  return `Instalment ${i + 1}`
}

function planText(plan: [number, string][]) {
  if (!plan.length) return null
  return list(plan.map(([pct], i) => `${pct}% ${planLabel(plan, i).toLowerCase().replace(/^instalment \d+$/, 'in instalments')}`))
}

export function unitName([beds, , , kind]: ProjectFacts['units'][number], fallback: string) {
  const k = kind ?? fallback
  if (beds === 0) return `Studio ${k}`
  return beds ? `${beds}-bedroom ${k}` : sentence(PLURAL[k] ?? `${k}s`)
}

export function summary(f: ProjectFacts) {
  const what = sentence(`${bedrooms(f.beds) ? `${bedrooms(f.beds)} ` : ''}${kinds(f.types)} by ${f.developer} ${at(f.area)}, Abu Dhabi`)
  const price = f.price ? `, from ${aed(f.price)}` : ''
  const when = f.ready ? ' Ready to move in.' : f.handover ? ` Handover ${f.handover}.` : ''
  const plan = f.plan.length ? ` ${f.plan.map(([p]) => p).join('/')} payment plan.` : ''
  return `${what}${price}.${when}${plan}`.slice(0, 320)
}

export function description(f: ProjectFacts): string[] {
  const out: string[] = []
  const stage = f.ready ? 'a completed development' : 'an off-plan development'
  const beds = bedrooms(f.beds)
  const size = f.size ? (f.size[0] === f.size[1] ? `, around ${sqft(f.size[0])}` : `, from ${sqft(f.size[0])} to ${sqft(f.size[1])}`) : ''
  out.push(`${f.title} is ${stage} by ${f.developer} ${at(f.area)}, Abu Dhabi, offering ${beds ? `${beds} ` : ''}${kinds(f.types)}${size}.`)

  const units = f.units.filter(([b, s]) => b != null || s != null)
  if (units.length) {
    const fallback = f.types[0] ?? 'home'
    const parts = units.map((u) => {
      const [, s, p] = u
      return `${unitName(u, fallback).toLowerCase()}${s ? ` from ${sqft(s)}` : ''}${p ? ` (from ${aed(p)})` : ''}`
    })
    out.push(`Layouts include ${list(parts)}.`)
  }

  const money: string[] = []
  if (f.price) money.push(`Prices start from ${aed(f.price)}`)
  const plan = planText(f.plan)
  if (plan) money.push(`${money.length ? 'the' : 'The'} payment plan is ${plan}`)
  if (f.ready) money.push(`${money.length ? 'the' : 'The'} homes are ready to move into`)
  else if (f.handover) money.push(`${money.length ? 'handover' : 'Handover'} is scheduled for ${f.handover}`)
  if (money.length) out.push(`${money.join(', ')}.`)

  const amenities = f.amenities.map((a) => AMENITY[a]).filter(Boolean)
  if (amenities.length) out.push(`Residents have ${list(amenities)}.`)

  if (f.nearby.length) {
    const near = f.nearby.slice(0, 4).map(([place, min, mode]) => `${place} (${min} min ${mode === 'walk' ? 'walk' : 'drive'})`)
    out.push(`Nearby: ${list(near)}.`)
  }

  out.push('Prices and availability change with each release. A La Maison advisor can share the current price list, floor plans and payment plan.')
  return out
}

export function faqs(f: ProjectFacts): { question: string; answer: string }[] {
  const out = [
    { question: `Who is the developer of ${f.title}?`, answer: `${f.title} is developed by ${f.developer}.` },
    {
      question: `Where is ${f.title}?`,
      answer: `${f.title} is ${at(f.area)}, Abu Dhabi.${f.nearby[0] ? ` ${f.nearby[0][0]} is about ${f.nearby[0][1]} minutes away by ${f.nearby[0][2] === 'walk' ? 'foot' : 'car'}.` : ''}`,
    },
    {
      question: `What types of homes are available at ${f.title}?`,
      answer: sentence(`${bedrooms(f.beds) ? `${bedrooms(f.beds)} ` : ''}${kinds(f.types)}${f.size ? ` from ${sqft(f.size[0])}` : ''}.`),
    },
  ]
  if (f.price) out.push({ question: `What is the starting price at ${f.title}?`, answer: `Prices start from ${aed(f.price)}. Ask an advisor for the current price list.` })
  if (f.ready) out.push({ question: `Is ${f.title} ready to move in?`, answer: 'Yes, the development is completed.' })
  else if (f.handover) out.push({ question: `When is the handover of ${f.title}?`, answer: `Handover is scheduled for ${f.handover}.` })
  const plan = planText(f.plan)
  if (plan) out.push({ question: `What is the payment plan for ${f.title}?`, answer: sentence(`${plan}.`) })
  return out
}
