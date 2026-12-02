import { postgresAdapter } from '@payloadcms/db-postgres'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { s3Storage } from '@payloadcms/storage-s3'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { canAssignTenantRoles, canEditContent, hiddenUnlessIn, isService, isSuperAdmin, TENANT_ROLES } from './access/roles'
import { Agents, Areas, Developers, Jobs, Listings, Pages, Posts } from './collections/catalog'
import { Media, Tenants, Users } from './collections/core'
import { Projects } from './collections/Projects'
import { Applications, Categories, Chats, Comments, Leads, Testimonials } from './collections/support'
import { Brand, Navigation, Themes } from './collections/tenant-globals'
import { appEnv, assertDeployEnv, assertSafeDatabase, isLocalDatabase } from './lib/env'
import { pathFor } from './lib/paths'
import type { Config } from './payload-types'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

assertSafeDatabase()
assertDeployEnv()

const SEO_COLLECTIONS = ['pages', 'projects', 'areas', 'developers', 'listings', 'posts', 'agents', 'jobs'] as const

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: appEnv === 'production' ? ' · Studio' : ` · Studio (${appEnv})` },
    components: {
      graphics: { Logo: '/components/admin/LoginBrand#LoginLogo', Icon: '/components/admin/StudioChrome#StudioIcon' },
      beforeNavLinks: ['/components/admin/StudioChrome#DashboardLink'],
      beforeLogin: ['/components/admin/LoginBrand#LoginIntro'],
      providers: ['/components/admin/StudioTheme#StudioTheme'],
      views: { dashboard: { Component: '/components/admin/Dashboard#Dashboard' } },
    },
  },
  i18n: { supportedLanguages: { en, ar }, fallbackLanguage: 'en' },
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'ar', label: 'العربية', rtl: true },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  collections: [
    Pages,
    Projects,
    Listings,
    Areas,
    Developers,
    Posts,
    Categories,
    Comments,
    Agents,
    Testimonials,
    Leads,
    Chats,
    Jobs,
    Applications,
    Media,
    Brand,
    Themes,
    Navigation,
    Tenants,
    Users,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Only the local Docker database gets schema pushed in dev; Neon branches change through committed migrations (`pnpm migrate`).
    push: appEnv === 'local' && isLocalDatabase(),
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  jobs: {
    // Scheduled publishing and future tasks (IndexNow pings, lead webhooks) run here.
    // Long-running servers poll every minute; serverless hosts call /api/payload-jobs/run from a cron instead.
    autoRun: [{ cron: '* * * * *', allQueues: true }],
    shouldAutoRun: () => process.env.JOBS_AUTORUN !== 'false',
    access: {
      run: ({ req }) =>
        isSuperAdmin(req.user as never) ||
        (Boolean(process.env.CRON_SECRET) && req.headers.get('authorization') === `Bearer ${process.env.CRON_SECRET}`),
    },
  },
  sharp,
  plugins: [
    // Media goes to an S3-compatible bucket (Cloudflare R2 in staging/production, MinIO locally) when S3_BUCKET is set.
    // Without it uploads stay on disk; the prefix field exists either way so both share one schema.
    // The bucket stays private: every file, CVs included, is served through Payload's access control at /api/<collection>/file/*.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      bucket: process.env.S3_BUCKET || '',
      collections: { media: true, applications: true },
      alwaysInsertFields: true,
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
    nestedDocsPlugin({
      collections: ['areas'],
      generateLabel: (_, doc) => String(doc.name ?? ''),
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
    }),
    redirectsPlugin({
      collections: ['pages', 'projects', 'areas', 'developers', 'listings', 'posts', 'jobs'],
      overrides: { admin: { group: 'SEO', hidden: hiddenUnlessIn('redirects') }, access: { read: () => true, create: canEditContent, update: canEditContent, delete: canEditContent } },
    }),
    seoPlugin({
      collections: [...SEO_COLLECTIONS],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => String(doc?.title ?? doc?.name ?? ''),
      generateDescription: ({ doc }) => String(doc?.summary ?? doc?.excerpt ?? ''),
      generateURL: ({ doc, collectionSlug, locale }) =>
        pathFor(collectionSlug ?? '', doc ?? {}, (locale as 'en' | 'ar') ?? 'en') ?? '',
    }),
    multiTenantPlugin<Config>({
      tenantsSlug: 'tenants',
      userHasAccessToAllTenants: (user) => isSuperAdmin(user) || isService(user),
      tenantsArrayField: {
        includeDefaultField: true,
        rowFields: [
          {
            name: 'roles',
            type: 'select',
            hasMany: true,
            required: true,
            defaultValue: ['editor'],
            options: [
              { label: 'Tenant admin', value: 'tenant-admin' },
              { label: 'Editor', value: 'editor' },
              { label: 'Agent', value: 'agent' },
              { label: 'Marketing', value: 'marketing' },
              { label: 'HR', value: 'hr' },
            ] satisfies { label: string; value: (typeof TENANT_ROLES)[number] }[],
            admin: {
              description:
                'Tenant admin: everything for the agency. Editor: pages, projects and content. Agent: the leads assigned to them. Marketing: buy and rent listings and their images. HR: blog posts, job openings and CV applications.',
            },
            // Only admins hand out roles, so a marketing user or editor cannot promote themselves.
            access: { create: canAssignTenantRoles, update: canAssignTenantRoles },
          },
        ],
      },
      collections: {
        pages: {},
        projects: {},
        listings: {},
        areas: {},
        developers: {},
        posts: {},
        categories: {},
        comments: {},
        agents: {},
        testimonials: {},
        leads: {},
        chats: {},
        jobs: {},
        applications: {},
        media: {},
        redirects: {},
        brand: { isGlobal: true },
        themes: { isGlobal: true },
        navigation: { isGlobal: true },
      },
    }),
  ],
})
