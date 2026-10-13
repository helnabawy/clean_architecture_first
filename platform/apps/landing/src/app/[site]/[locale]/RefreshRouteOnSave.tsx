'use client'

import { RefreshRouteOnSave as Refresh } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

/** In draft mode, re-render the page whenever the editor's draft autosaves. */
export function RefreshRouteOnSave({ serverURL }: { serverURL: string }) {
  const router = useRouter()
  return <Refresh refresh={() => router.refresh()} serverURL={serverURL} />
}
