import { compileTheme } from '@platform/theme'
import { getTranslation } from '@payloadcms/translations'
import type { DashboardViewServerProps } from '@payloadcms/next/views'
import { cookies } from 'next/headers'
import Link from 'next/link'
import type { CollectionSlug, Payload, PayloadRequest, Where } from 'payload'

import { toTokens } from '@/collections/tenant-globals'
import { previewURL } from '@/collections/content'
import type { Lead, Navigation, Tenant, Theme, User } from '@/payload-types'
import { copyFor, type Copy } from './copy'
import { FindOrCreate, type CreateAction, type Searchable } from './FindOrCreate'
import { Greeting } from './Greeting'
import { GROUP_OF, selectedTenant, STAGE_STATUS, type Hue, type LeadStage } from './studio'

const SEARCHABLE: CollectionSlug[] = ['projects', 'leads', 'pages', 'posts', 'listings', 'areas', 'developers', 'jobs', 'applications']
const DRAFTABLE: CollectionSlug[] = ['projects', 'pages', 'posts', 'listings', 'areas', 'developers']
const WEEK = 7 * 24 * 60 * 60 * 1000

type Ctx = {
  payload: Payload
  user: User
  req: PayloadRequest
  tenant: string | null
  canRead: (slug: string) => boolean
}

const scoped = (payload: Payload, slug: string) =>
  payload.collections[slug as CollectionSlug]?.config.flattenedFields.some((f) => f.name === 'tenant') ?? false

const withTenant = (ctx: Ctx, slug: string, where?: Where): Where | undefined => {
  if (!ctx.tenant || !scoped(ctx.payload, slug)) return where
  const t: Where = { tenant: { equals: ctx.tenant } }
  return where ? { and: [t, where] } : t
}

/** Every query runs as the signed-in user, so agents see only their own leads. */
const access = (ctx: Ctx) => ({ user: ctx.user, overrideAccess: false, req: ctx.req })

async function safe<T, F = T>(fn: () => Promise<T>, fallback: F): Promise<T | F> {
  try {
    return await fn()
  } catch {
    return fallback
  }
}

function since(date: string, locale: string): string {
  const diff = (new Date(date).getTime() - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' })
  const abs = Math.abs(diff)
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  if (abs < 86400 * 7) return rtf.format(Math.round(diff / 86400), 'day')
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(date))
}

async function leadsPanel(ctx: Ctx) {
  if (!ctx.canRead('leads')) return null
  const recentWhere = { createdAt: { greater_than: new Date(Date.now() - WEEK).toISOString() } }
  const [fresh, unassigned, latest] = await Promise.all([
    safe(() => ctx.payload.count({ collection: 'leads', where: withTenant(ctx, 'leads', { status: { equals: 'new' } }), ...access(ctx) }), { totalDocs: 0 }),
    safe(
      () =>
        ctx.payload.count({
          collection: 'leads',
          where: withTenant(ctx, 'leads', { and: [{ status: { equals: 'new' } }, { assignee: { exists: false } }] }),
          ...access(ctx),
        }),
      { totalDocs: 0 },
    ),
    safe(
      () =>
        ctx.payload.find({
          collection: 'leads',
          where: withTenant(ctx, 'leads', recentWhere),
          sort: '-createdAt',
          limit: 5,
          depth: 1,
          select: { name: true, status: true, intent: true, project: true, assignee: true, createdAt: true },
          ...access(ctx),
        }),
      { docs: [] as Lead[] },
    ),
  ])
  return { fresh: fresh.totalDocs, unassigned: unassigned.totalDocs, latest: latest.docs as Lead[] }
}

type ContentItem = { key: string; title: string | null; type: string; kind: 'draft' | 'scheduled'; when: string; href: string }

async function contentPanel(ctx: Ctx, admin: string, labelOf: (slug: string) => string) {
  const readable = DRAFTABLE.filter(ctx.canRead)
  const titleOf = (slug: string) => ctx.payload.collections[slug as CollectionSlug]?.config.admin.useAsTitle ?? 'id'

  const drafts = await Promise.all(
    readable.map((slug) =>
      safe(
        () =>
          ctx.payload.find({
            collection: slug,
            where: withTenant(ctx, slug, { _status: { equals: 'draft' } }),
            draft: true,
            sort: '-updatedAt',
            limit: 4,
            depth: 0,
            ...access(ctx),
          }),
        { docs: [], totalDocs: 0 },
      ).then((r) => ({ slug, docs: r.docs as unknown as Record<string, unknown>[], totalDocs: r.totalDocs })),
    ),
  )
  const draftCount = drafts.reduce((n, r) => n + r.totalDocs, 0)
  const draftItems: ContentItem[] = drafts.flatMap(({ slug, docs }) =>
    docs.map((d) => ({
      key: `${slug}:${String(d.id)}`,
      title: (d[titleOf(slug)] as string | undefined) || null,
      type: labelOf(slug),
      kind: 'draft' as const,
      when: String(d.updatedAt),
      href: `${admin}/collections/${slug}/${String(d.id)}`,
    })),
  )

  // Scheduled publishes are queued jobs; each is kept only if this user can read its document in this agency.
  const jobs = await safe(
    () =>
      ctx.payload.find({
        collection: 'payload-jobs',
        where: {
          and: [
            { taskSlug: { equals: 'schedulePublish' } },
            { completedAt: { exists: false } },
            { waitUntil: { greater_than: new Date().toISOString() } },
          ],
        },
        sort: 'waitUntil',
        limit: 20,
        depth: 0,
        overrideAccess: true,
      }),
    { docs: [] },
  )
  const scheduled = (
    await Promise.all(
      jobs.docs.map(async (job): Promise<ContentItem | null> => {
        const input = job.input as { doc?: { relationTo?: string; value?: number | string } } | null
        const slug = input?.doc?.relationTo
        const value = input?.doc?.value
        if (!slug || value == null || !ctx.canRead(slug)) return null
        const doc = await safe(
          () => ctx.payload.findByID({ collection: slug as CollectionSlug, id: value, depth: 0, draft: true, ...access(ctx) }),
          null,
        )
        const docTenant = doc && typeof doc === 'object' && 'tenant' in doc ? (doc as { tenant?: unknown }).tenant : undefined
        if (!doc || (ctx.tenant && docTenant != null && String(docTenant) !== ctx.tenant)) return null
        return {
          key: `job:${String(job.id)}`,
          title: ((doc as unknown as Record<string, unknown>)[titleOf(slug)] as string | undefined) || null,
          type: labelOf(slug),
          kind: 'scheduled',
          when: String(job.waitUntil),
          href: `${admin}/collections/${slug}/${String(value)}`,
        }
      }),
    )
  ).filter((x): x is ContentItem => x !== null)

  const [comments, missingSeo] = await Promise.all([
    ctx.canRead('comments')
      ? safe(
          () => ctx.payload.count({ collection: 'comments', where: withTenant(ctx, 'comments', { status: { equals: 'pending' } }), ...access(ctx) }),
          { totalDocs: 0 },
        ).then((r) => r.totalDocs)
      : 0,
    ctx.canRead('projects')
      ? safe(
          () =>
            ctx.payload.count({
              collection: 'projects',
              where: withTenant(ctx, 'projects', { or: [{ 'meta.description': { exists: false } }, { 'meta.description': { equals: '' } }] }),
              ...access(ctx),
            }),
          { totalDocs: 0 },
        ).then((r) => r.totalDocs)
      : 0,
  ])

  const items = [...scheduled.slice(0, 2), ...draftItems.sort((a, b) => b.when.localeCompare(a.when))].slice(0, 4)
  return { draftCount, scheduledCount: scheduled.length, items, comments, missingSeo }
}

async function sitePanel(ctx: Ctx, locale: string) {
  if (!ctx.tenant) return null
  const [tenant, theme, nav] = await Promise.all([
    safe(() => ctx.payload.findByID({ collection: 'tenants', id: ctx.tenant!, depth: 0, overrideAccess: true }) as Promise<Tenant>, null),
    safe(
      () => ctx.payload.find({ collection: 'themes', where: { tenant: { equals: ctx.tenant } }, limit: 1, depth: 0, ...access(ctx) }),
      { docs: [] as Theme[] },
    ),
    safe(
      () => ctx.payload.find({ collection: 'navigation', where: { tenant: { equals: ctx.tenant } }, limit: 1, depth: 0, ...access(ctx) }),
      { docs: [] as Navigation[] },
    ),
  ])
  const themeDoc = theme.docs[0] as Theme | undefined
  const issues = themeDoc ? compileTheme(toTokens(themeDoc as unknown as Record<string, unknown>)).issues.length : null
  const domain = tenant?.domains?.[0]?.domain
  return {
    name: tenant?.name ?? '',
    domain,
    themeName: themeDoc?.name ?? null,
    issues,
    navCount: (nav.docs[0] as Navigation | undefined)?.header?.length ?? 0,
    locales: (tenant?.enabledLocales ?? ['en']).map((l) => (l === 'ar' ? 'العربية' : 'English')),
    preview: previewURL('pages', { slug: 'home', tenant: ctx.tenant }, locale),
  }
}

async function collectionMap(ctx: Ctx, props: DashboardViewServerProps, admin: string) {
  const groups = props.navGroups ?? []
  return Promise.all(
    groups.map(async (g) => ({
      label: g.label,
      hue: (GROUP_OF[g.label] ?? 'neutral') as Hue,
      items: await Promise.all(
        g.entities.map(async (e) => {
          const isCollection = e.type === 'collections'
          const count = isCollection
            ? await safe(
                () => ctx.payload.count({ collection: e.slug as CollectionSlug, where: withTenant(ctx, e.slug), ...access(ctx) }).then((r) => r.totalDocs),
                null as number | null,
              )
            : null
          return {
            slug: e.slug,
            label: getTranslation(e.label, props.i18n),
            count,
            href: `${admin}/${isCollection ? 'collections' : 'globals'}/${e.slug}`,
          }
        }),
      ),
    })),
  )
}

function Stage({ status, copy }: { status: string | null | undefined; copy: Copy }) {
  const s = (status ?? 'new') as LeadStage
  return (
    <span className="studio-status" data-status={STAGE_STATUS[s] ?? 'closed'}>
      {copy.stage[s] ?? s}
    </span>
  )
}

export async function Dashboard(props: DashboardViewServerProps) {
  const { payload, permissions, i18n, user, locale } = props
  const req = props.initPageResult.req
  const copy = copyFor(i18n.language)
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const admin = payload.config.routes.admin
  const api = payload.config.routes.api
  const tenant = selectedTenant((await cookies()).get('payload-tenant')?.value)
  const visible = (slug: string) => props.visibleEntities?.collections.includes(slug as CollectionSlug) ?? true
  const ctx: Ctx = {
    payload,
    user: user as User,
    req,
    tenant,
    // Readable is not enough: a collection hidden from this user (e.g. pages for marketing) 404s in the admin.
    canRead: (slug) => Boolean(permissions?.collections?.[slug as CollectionSlug]?.read) && visible(slug),
  }
  const canCreate = (slug: string) => Boolean(permissions?.collections?.[slug as CollectionSlug]?.create) && visible(slug)
  const singular = (slug: string) => getTranslation(payload.collections[slug as CollectionSlug]!.config.labels.singular, i18n)

  const [leads, content, site, map] = await Promise.all([
    leadsPanel(ctx),
    contentPanel(ctx, admin, (slug) => singular(slug)),
    sitePanel(ctx, locale?.code ?? 'en'),
    collectionMap(ctx, props, admin),
  ])

  const tenantName = site?.name || copy.allTenants
  const hueOf = (slug: string): Hue => {
    const group = payload.collections[slug as CollectionSlug]?.config.admin.group
    return GROUP_OF[typeof group === 'string' ? group : ''] ?? 'neutral'
  }

  const actionDefs: { slug: string; label: string; keywords: string[]; href?: string }[] = [
    { slug: 'projects', label: copy.actions.project, keywords: ['project', 'off-plan', 'مشروع'] },
    { slug: 'pages', label: copy.actions.page, keywords: ['page', 'صفحة'] },
    { slug: 'posts', label: copy.actions.post, keywords: ['post', 'blog', 'article', 'مقال'] },
    { slug: 'listings', label: copy.actions.listing, keywords: ['listing', 'rent', 'buy', 'عقار'] },
    { slug: 'jobs', label: copy.actions.job, keywords: ['job', 'role', 'vacancy', 'career', 'وظيفة'] },
    { slug: 'users', label: copy.actions.user, keywords: ['user', 'invite', 'team', 'مستخدم'] },
  ]
  const actions: CreateAction[] = actionDefs
    .filter((a) => canCreate(a.slug))
    .map((a) => ({ label: a.label, href: `${admin}/collections/${a.slug}/create`, hue: hueOf(a.slug), keywords: a.keywords }))
  const themeAction = ctx.canRead('themes') && tenant ? { label: copy.actions.theme, href: `${admin}/collections/themes`, hue: 'identity' as Hue } : null

  const searchable: Searchable[] = SEARCHABLE.filter(ctx.canRead).map((slug) => ({
    slug,
    label: singular(slug),
    titleField: payload.collections[slug]!.config.admin.useAsTitle ?? 'id',
    hue: hueOf(slug),
    scoped: scoped(payload, slug),
    drafts: DRAFTABLE.includes(slug),
  }))

  const dateLine = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-AE' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  const name = (user as User | null)?.name?.split(' ')[0] ?? ''

  return (
    <div className="studio">
      <header className="studio-hello">
        <Greeting name={name} words={copy.greeting} />
        <p className="studio-hello__line">
          {dateLine} · {tenantName}
        </p>
      </header>

      <FindOrCreate
        searchable={searchable}
        actions={themeAction ? [...actions, { ...themeAction, keywords: ['theme', 'colour', 'color', 'مظهر'] }] : actions}
        adminRoute={admin}
        apiRoute={api}
        tenant={tenant}
        copy={copy.find}
      />

      <nav className="studio-actions" aria-label={copy.actions.label}>
        {actions.map((a) => (
          <Link key={a.href} href={a.href} className="studio-action">
            <span className="studio-chip" data-hue={a.hue} aria-hidden="true" />
            {a.label}
          </Link>
        ))}
        {themeAction && (
          <Link href={themeAction.href} className="studio-action">
            <span className="studio-chip" data-hue="identity" aria-hidden="true" />
            {themeAction.label}
          </Link>
        )}
        {site?.preview && (
          <a href={site.preview} className="studio-action" target="_blank" rel="noopener">
            <span className="studio-chip" data-hue="sales" aria-hidden="true" />
            {copy.actions.preview}
          </a>
        )}
      </nav>

      <div className="studio-panels">
        {leads && (
          <section className="studio-panel" data-hue="sales" aria-labelledby="studio-leads">
            <header className="studio-panel__head">
              <h2 id="studio-leads">{copy.leads.title}</h2>
              <Link href={`${admin}/collections/leads`}>{copy.leads.all}</Link>
            </header>
            <p className="studio-panel__lead">{copy.leads.summary(leads.fresh, leads.unassigned)}</p>
            {leads.latest.length ? (
              <ul className="studio-rows">
                {leads.latest.map((l) => {
                  const project = typeof l.project === 'object' && l.project ? l.project.title : null
                  return (
                    <li key={l.id}>
                      <Link href={`${admin}/collections/leads/${l.id}`} className="studio-row">
                        <span className="studio-row__title">{l.name}</span>
                        <Stage status={l.status} copy={copy} />
                        <span className="studio-row__meta">
                          {project ? `${project} · ` : ''}
                          {since(l.createdAt, lang)}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="studio-empty">{copy.leads.empty}</p>
            )}
          </section>
        )}

        <section className="studio-panel" data-hue="content" aria-labelledby="studio-content">
          <header className="studio-panel__head">
            <h2 id="studio-content">{copy.content.title}</h2>
            <span>{copy.content.window}</span>
          </header>
          <p className="studio-panel__lead">{copy.content.summary(content.draftCount, content.scheduledCount)}</p>
          {content.items.length || content.comments || content.missingSeo ? (
            <ul className="studio-rows">
              {content.items.map((c) => (
                <li key={c.key}>
                  <Link href={c.href} className="studio-row">
                    <span className="studio-row__title" data-untitled={c.title ? undefined : ''}>
                      {c.title ?? copy.content.untitled}
                    </span>
                    <span className="studio-status" data-status={c.kind === 'draft' ? 'attention' : 'open-3'}>
                      {c.kind === 'draft' ? copy.content.draft : copy.content.scheduled}
                    </span>
                    <span className="studio-row__meta">
                      {c.type} · {since(c.when, lang)}
                    </span>
                  </Link>
                </li>
              ))}
              {content.comments > 0 && (
                <li>
                  <Link href={`${admin}/collections/comments?where[status][equals]=pending`} className="studio-row">
                    <span className="studio-row__title">{copy.content.comments(content.comments)}</span>
                    <span className="studio-status" data-status="attention">
                      {content.comments}
                    </span>
                  </Link>
                </li>
              )}
              {content.missingSeo > 0 && (
                <li>
                  <Link href={`${admin}/collections/projects`} className="studio-row">
                    <span className="studio-row__title">{copy.content.missingSeo(content.missingSeo)}</span>
                    <span className="studio-row__act">{copy.content.fix}</span>
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <p className="studio-empty">{copy.content.empty}</p>
          )}
        </section>

        <section className="studio-panel" data-hue="identity" aria-labelledby="studio-site">
          <header className="studio-panel__head">
            <h2 id="studio-site">{copy.site.title}</h2>
            {site?.domain && <span dir="ltr">{site.domain}</span>}
          </header>
          {site ? (
            <>
              <p className="studio-panel__lead" data-tone={site.issues ? 'warn' : undefined}>
                {site.issues == null ? copy.site.noTheme : site.issues ? copy.site.contrastBad(site.issues) : copy.site.contrastOk}
              </p>
              <ul className="studio-rows">
                <li>
                  <Link href={`${admin}/collections/themes`} className="studio-row">
                    <span className="studio-row__title">{copy.site.theme}</span>
                    <span className="studio-row__meta">{site.themeName ?? copy.site.noTheme}</span>
                    <span className="studio-row__act">{copy.site.edit}</span>
                  </Link>
                </li>
                <li>
                  <Link href={`${admin}/collections/navigation`} className="studio-row">
                    <span className="studio-row__title">{copy.site.navigation}</span>
                    <span className="studio-row__meta">{copy.site.navCount(site.navCount)}</span>
                    <span className="studio-row__act">{copy.site.edit}</span>
                  </Link>
                </li>
                <li className="studio-row studio-row--static">
                  <span className="studio-row__title">{copy.site.locales}</span>
                  <span className="studio-row__meta">{site.locales.join(', ')}</span>
                </li>
              </ul>
            </>
          ) : (
            <p className="studio-empty">{copy.site.pick}</p>
          )}
        </section>
      </div>

      {/* The rest of the studio as one strip of chips, most-used collections first. */}
      <nav className="studio-map" aria-label={copy.map.label}>
        <h2 className="studio-map__title">{copy.map.label}</h2>
        <ul>
          {map
            .flatMap((g) => g.items.map((i) => ({ ...i, hue: g.hue })))
            .sort((a, b) => (b.count ?? -1) - (a.count ?? -1))
            .map((i) => (
              <li key={i.slug}>
                <Link href={i.href} className="studio-map__chip">
                  <span className="studio-chip" data-hue={i.hue} aria-hidden="true" />
                  {i.label}
                  {i.count != null && <span className="studio-map__count">{i.count}</span>}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </div>
  )
}
