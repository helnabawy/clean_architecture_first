import { describe, expect, it } from 'vitest'

import { findMatchingProjects } from './project-search'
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
})
