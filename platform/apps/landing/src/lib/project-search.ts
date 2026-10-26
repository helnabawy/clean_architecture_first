import { url } from './seo'
import type { Site } from './site'
import { rel } from './format'
import type { Area, Developer, Locale, Project } from './types'

const STOP_WORDS = new Set([
  'a', 'about', 'all', 'an', 'and', 'any', 'are', 'can', 'could', 'do', 'for', 'find', 'from', 'give', 'have', 'i',
  'in', 'is', 'list', 'looking', 'me', 'matching', 'of', 'on', 'or', 'please', 'project', 'projects', 'show', 'some',
  'that', 'the', 'there', 'to', 'want', 'what', 'which', 'with', 'you', 'ابحث', 'اعرض', 'اريد', 'أريد', 'المشاريع',
  'مشاريع', 'مشروع', 'جميع', 'في', 'عن', 'كل', 'لي', 'من', 'و',
])

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[إأآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function termsFrom(query: string) {
  return normalize(query)
    .split(/\s+/)
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term))
}

function variantForms(value: string): string[] {
  const variants = new Set<string>([value])
  for (const form of [...variants]) {
    variants.add(form.replace(/yat$/, 'at'))
    variants.add(form.replace(/at$/, 'yat'))
    variants.add(form.replace(/ya$/, 'a'))
    variants.add(form.replace(/ia$/, 'a'))
    variants.add(form.replace(/i$/, 'y'))
    variants.add(form.replace(/y$/, 'i'))
    variants.add(form.replace(/ay$/, 'ai'))
    variants.add(form.replace(/ai$/, 'ay'))
  }
  return [...variants]
}

function cosineSimilarity(left: string, right: string) {
  const ngrams = (value: string) => {
    const counts = new Map<string, number>()
    for (let index = 0; index < value.length - 1; index += 1) {
      const ngram = value.slice(index, index + 2)
      counts.set(ngram, (counts.get(ngram) ?? 0) + 1)
    }
    return counts
  }
  const leftNgrams = ngrams(left)
  const rightNgrams = ngrams(right)
  let dotProduct = 0
  let leftMagnitude = 0
  let rightMagnitude = 0
  for (const [ngram, count] of leftNgrams) {
    dotProduct += count * (rightNgrams.get(ngram) ?? 0)
    leftMagnitude += count * count
  }
  for (const count of rightNgrams.values()) rightMagnitude += count * count
  return dotProduct / Math.sqrt(leftMagnitude * rightMagnitude)
}

function matchingSimilarity(searchable: string, term: string) {
  const termForms = variantForms(term)
  if (termForms.some((form) => searchable.includes(form))) return 1

  if (term.length < 4) return 0
  const words = searchable.split(/[\s-]+/)
  return words.reduce((best, word) => {
    if (word.length < 4) return best
    return Math.max(best, cosineSimilarity(term, word))
  }, 0)
}

export function findMatchingProjects(query: string, projects: Project[]) {
  const terms = [...new Set(termsFrom(query))]
  const searchableProjects = projects
    .map((project) => {
      const area = rel<Area>(project.area)?.name ?? ''
      const developer = rel<Developer>(project.developer)?.name ?? ''
      const title = normalize(project.title)
      const areaText = normalize(area)
      const developerText = normalize(developer)
      const otherText = normalize(
        [
          project.summary,
          project.address,
          project.status,
          project.handover,
          project.priceFrom,
          project.bedroomsFrom,
          project.bedroomsTo,
          project.sizeFrom,
          project.sizeTo,
          ...(project.propertyTypes ?? []),
          ...(project.amenities ?? []),
        ]
          .filter(Boolean)
          .join(' '),
      )
      const searchable = `${title} ${areaText} ${developerText} ${otherText}`
      return { project, title, areaText, developerText, otherText, searchable }
    })
  const matchedTerms = terms.filter((term) =>
    searchableProjects.some((item) => matchingSimilarity(item.searchable, term) >= 0.55),
  )
  if (terms.length > 0 && matchedTerms.length === 0) return []

  return searchableProjects
    .filter(({ searchable }) => matchedTerms.every((term) => matchingSimilarity(searchable, term) >= 0.55))
    .map(({ project, title, areaText, developerText, otherText }) => {
      const score = matchedTerms.reduce(
        (total, term) =>
          total +
          matchingSimilarity(title, term) * 4 +
          matchingSimilarity(areaText, term) * 3 +
          matchingSimilarity(developerText, term) * 3 +
          matchingSimilarity(otherText, term),
        0,
      )
      return { project, score }
    })
    .sort((a, b) => b.score - a.score || a.project.title.localeCompare(b.project.title))
    .map(({ project }) => project)
}

export function projectSearchReply(site: Site, projects: Project[], locale: Locale) {
  const intro =
    locale === 'ar'
      ? 'مساعد الذكاء الاصطناعي غير متاح حالياً، لكنني بحثت في المشاريع المنشورة:'
      : 'I will searched the published projects:'
  if (!projects.length) {
    return locale === 'ar'
      ? `${intro}\nلم أجد مشاريع مطابقة. جرّب اسم المشروع أو المنطقة أو المطوّر.`
      : `${intro}\nI couldn’t find a match. Try a project name, area, or developer.`
  }
  const results = projects.map((project) => `- ${project.title}: ${url(site, `/projects/${project.slug}`)}`)
  return `${intro}\n${results.join('\n')}`
}
