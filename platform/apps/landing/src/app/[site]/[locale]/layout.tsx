import { RefreshRouteOnSave } from './RefreshRouteOnSave'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { themeToCss } from '@platform/theme'

import '../../catalogue.css'
import { JsonLd } from '@/components/JsonLd'
import { CMS_URL } from '@/lib/cms'
import { t } from '@/lib/i18n'
import { organization } from '@/lib/seo'
import { getSite } from '@/lib/site'
import { isLocale } from '@/lib/types'

export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ site: string; locale: string }> }) {
  const { site: siteParam, locale } = await params
  if (!isLocale(locale)) notFound()
  const site = await getSite(siteParam, locale)
  if (!(site.tenant.enabledLocales ?? ['en']).includes(locale)) notFound()

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={site.theme.fontHref} />
        <style dangerouslySetInnerHTML={{ __html: themeToCss(site.theme) }} />
        <meta name="theme-color" content={site.theme.semantic.bg.hex} />
      </head>
      <body>
        <a className="skip" href="#main">
          {t(locale).skip}
        </a>
        {children}
        <JsonLd data={organization(site)} />
        {site.draft && <RefreshRouteOnSave serverURL={CMS_URL} />}
      </body>
    </html>
  )
}
