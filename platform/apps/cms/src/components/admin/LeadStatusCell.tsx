import type { DefaultServerCellComponentProps } from 'payload'

import { copyFor } from './copy'
import { STAGE_STATUS, type LeadStage } from './studio'

/** The pipeline stage as the same coloured pill the dashboard uses. */
export function LeadStatusCell({ cellData, i18n }: DefaultServerCellComponentProps) {
  if (!cellData) return null
  const stage = String(cellData) as LeadStage
  return (
    <span className="studio-status" data-status={STAGE_STATUS[stage] ?? 'closed'}>
      {copyFor(i18n?.language).stage[stage] ?? stage}
    </span>
  )
}
