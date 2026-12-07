import { RefreshRouteOnSave } from './RefreshRouteOnSave'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { themeToSwitchableCss } from '@platform/theme'

import '../../site.css'
import { JsonLd } from '@/components/JsonLd'
import { ThemeScript } from '@/components/ThemeToggle'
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
  const isLaMaison = site.tenant.domains?.some(({ domain }) => domain === 'lamaison-re.com') ?? false

  return (
    /*
     * site.css sets `scroll-behavior: smooth` so in-page anchors glide. Next 16
     * no longer suspends that during a route change unless this attribute says
     * to: without it a navigation animates from the old scroll position, and a
     * shorter new page clamps the animation at its own foot. Hash-only changes
     * keep their smooth scroll either way.
     */
    /* suppressHydrationWarning: themeScript sets data-theme on <html> before React hydrates. */
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={site.theme.fontHref} />
        <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
        <link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <style dangerouslySetInnerHTML={{ __html: themeToSwitchableCss(site.theme) }} />
        {(['light', 'dark'] as const).map((scheme) => (
          <meta
            key={scheme}
            name="theme-color"
            media={`(prefers-color-scheme: ${scheme})`}
            content={site.theme.schemes[scheme].semantic.surface.hex}
            data-scheme={scheme}
          />
        ))}
        <ThemeScript />
      </head>
      <body>
        {isLaMaison && (
          <noscript>
            <iframe
              src="https://www.googletagmanager.com/ns.html?id=GTM-TLCVRS6M"
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
              title="Google Tag Manager"
            />
          </noscript>
        )}
        <a className="skip" href="#main">
          {t(locale).skip}
        </a>
        {children}
        <JsonLd data={organization(site)} />
        {site.draft && <RefreshRouteOnSave serverURL={CMS_URL} />}
        {isLaMaison && (
          <Script id="google-tag-manager" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-TLCVRS6M');`}
          </Script>
        )}
      </body>
    </html>
  )
}
