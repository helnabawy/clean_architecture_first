import type { DefaultServerCellComponentProps } from 'payload'

import type { Status } from './studio'

/** Delivery stage moves from open toward done, on the same status palette as leads. */
const STAGE: Record<string, Status> = { 'off-plan': 'open-2', 'under-construction': 'open-4', ready: 'done' }

export function ProjectStatusCell({ cellData, field }: DefaultServerCellComponentProps) {
  if (!cellData) return null
  const value = String(cellData)
  const options = 'options' in field ? (field.options as ({ label: unknown; value: string } | string)[]) : []
  const option = options.find((o) => (typeof o === 'string' ? o : o.value) === value)
  const label = option && typeof option === 'object' && typeof option.label === 'string' ? option.label : value
  return (
    <span className="studio-status" data-status={STAGE[value] ?? 'closed'}>
      {label}
    </span>
  )
}
