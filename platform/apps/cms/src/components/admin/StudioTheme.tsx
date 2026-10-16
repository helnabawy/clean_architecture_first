import { themeToSwitchableCss } from '@platform/theme'
import { cookies } from 'next/headers'
import { getPayload } from 'payload'
import type { ReactNode } from 'react'
import config from '@payload-config'

import { groupHueCss, portalTheme, selectedTenant } from './studio'

/**
 * Wraps the whole admin. Supplies the portal's theme variables (both colour
 * schemes, switched by Payload's own `data-theme`), its face and the group
 * hues; studio.scss maps Payload's tokens onto them.
 */
export async function StudioTheme({ children }: { children?: ReactNode }) {
  const payload = await getPayload({ config })
  const tenant = selectedTenant((await cookies()).get('payload-tenant')?.value)
  const theme = await portalTheme(payload, tenant)

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={theme.fontHref} precedence="default" />
      {/* Not hoisted: switching tenant refreshes the layout, and this must re-render with it. */}
      <style dangerouslySetInnerHTML={{ __html: themeToSwitchableCss(theme) + groupHueCss() }} />
      {children}
    </>
  )
}
