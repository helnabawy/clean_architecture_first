import { describe, expect, it } from 'vitest'

import { findMatchingProjects, projectSearchReply } from './project-search'
import type { Site } from './site'
import type { Project } from './types'

const project = (title: string, area: string, slug: string): Project =>
  ({
    id: slug.length,
    title,
    slug,
    summary: '',
    status: 'off-plan',
    area: { id: 1, name: area },
    developer: { id: 1, name: 'Acme' },
  }) as Project

describe('project search fallback', () => {
  const projects = [project('Palm Residences', 'Dubai', 'palm-residences'), project('Marina Heights', 'Abu Dhabi', 'marina-heights')]

  it('filters by project, area, and developer name while ignoring request wording', () => {
    expect(findMatchingProjects('show me projects in Dubai', projects).map((item) => item.slug)).toEqual(['palm-residences'])
    expect(findMatchingProjects('Acme Marina', projects).map((item) => item.slug)).toEqual(['marina-heights'])
  })

  it('returns every project when the visitor asks for a general project list', () => {
    expect(findMatchingProjects('show all projects', projects)).toHaveLength(2)
  })

  it('ignores conversational words but does not return unrelated projects', () => {
    expect(findMatchingProjects('I am looking for a project in Dubai', projects).map((item) => item.slug)).toEqual(['palm-residences'])
    expect(findMatchingProjects('Do you have projects in London?', projects)).toEqual([])
  })

  it('normalizes common Arabic letter forms and diacritics', () => {
    expect(findMatchingProjects('دبي', [project('Palm Residences', 'دُبَيّ', 'palm-residences')])).toHaveLength(1)
  })

  it('matches project names regardless of accents and punctuation', () => {
    const projectWithAccents = project("Étoile d'Or Residences", 'Saadiyat', 'etoile-dor')
    expect(findMatchingProjects("Etoile d'Or", [projectWithAccents]).map((item) => item.slug)).toEqual(['etoile-dor'])
  })

  it('matches transliteration variants like saadiyat and saadiat', () => {
    const saadiyat = project('Saadiyat', 'Abu Dhabi', 'saadiyat')
    expect(findMatchingProjects('saadiat', [saadiyat]).map((item) => item.slug)).toEqual(['saadiyat'])
    expect(findMatchingProjects('saadiyat', [saadiyat]).map((item) => item.slug)).toEqual(['saadiyat'])
  })

  it('uses character n-gram similarity for misspelled area names', () => {
    const matches = [
      project('Jubail Bay', 'Jubail', 'jubail-bay'),
      project('Palm Residences', 'Dubai', 'palm-residences'),
    ]
    expect(findMatchingProjects('anything in jubil', matches).map((item) => item.slug)).toEqual(['jubail-bay'])
  })

  it('tolerates doubled, missing, swapped and extra letters', () => {
    const matches = [
      project('Riviera Residences II', 'Al Reem', 'riviera-residences-ii'),
      project('Saadiyat Lagoons', 'Saadiyat', 'saadiyat-lagoons'),
      project('Palm Residences', 'Dubai', 'palm-residences'),
    ]
    const slugs = (query: string) => findMatchingProjects(query, matches).map((item) => item.slug)
    expect(slugs('riverr')).toEqual(['riviera-residences-ii'])
    expect(slugs('rivierra')).toEqual(['riviera-residences-ii'])
    expect(slugs('lagoosn')).toEqual(['saadiyat-lagoons'])
    expect(slugs('residnces palm')).toEqual(['palm-residences'])
  })

  it('matches a half-typed word with a typo while searching as you type', () => {
    const matches = [project('Riviera Residences II', 'Al Reem', 'riviera-residences-ii'), project('Palm Residences', 'Dubai', 'palm-residences')]
    expect(findMatchingProjects('rivei', matches).map((item) => item.slug)).toEqual(['riviera-residences-ii'])
    expect(findMatchingProjects('lagoon', matches)).toEqual([])
  })

  it('formats project results as links using the project name as the label', () => {
    const site = { locale: 'en', origin: 'https://lamaison-re.com' } as Site
    const reply = projectSearchReply(site, [project('Jubail Bay', 'Jubail', 'jubail-bay')], 'en')
    expect(reply).toContain('[Jubail Bay](https://lamaison-re.com/projects/jubail-bay)')
    expect(reply).not.toContain('Jubail Bay: https://')
  })
})
