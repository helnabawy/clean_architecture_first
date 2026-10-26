// The CMS is the schema's single source of truth; the landing app only reads it.
export type {
  Agent,
  Area,
  Brand,
  Category,
  Comment,
  Developer,
  Job,
  Listing,
  Media,
  Navigation,
  Page,
  Post,
  Project,
  Tenant,
  Testimonial,
  Theme,
} from '../../../cms/src/payload-types'

export type Locale = 'en' | 'ar'
export const LOCALES: Locale[] = ['en', 'ar']
export const isLocale = (v: string): v is Locale => (LOCALES as string[]).includes(v)
