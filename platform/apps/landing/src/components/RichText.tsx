import type { ReactNode } from 'react'

import { mediaURL } from '@/lib/cms'

type Node = {
  type: string
  text?: string
  format?: number | string
  tag?: string
  listType?: string
  url?: string
  fields?: { url?: string; newTab?: boolean }
  /** An upload node's media document, populated at depth ≥ 1 */
  value?: { url?: string | null; alt?: string | null; width?: number | null; height?: number | null } | number
  children?: Node[]
}

const BOLD = 1
const ITALIC = 2

function inline(node: Node, key: number): ReactNode {
  if (node.type === 'text') {
    let out: ReactNode = node.text
    const f = typeof node.format === 'number' ? node.format : 0
    if (f & BOLD) out = <strong>{out}</strong>
    if (f & ITALIC) out = <em>{out}</em>
    return <span key={key}>{out}</span>
  }
  if (node.type === 'linebreak') return <br key={key} />
  if (node.type === 'link' || node.type === 'autolink') {
    const href = node.fields?.url ?? node.url
    return (
      <a key={key} href={href} {...(node.fields?.newTab ? { target: '_blank', rel: 'noopener' } : {})}>
        {node.children?.map(inline)}
      </a>
    )
  }
  return node.children ? <span key={key}>{node.children.map(inline)}</span> : null
}

function block(node: Node, key: number): ReactNode {
  switch (node.type) {
    case 'paragraph':
      return node.children?.length ? <p key={key}>{node.children.map(inline)}</p> : null
    case 'heading': {
      if (!node.children?.length) return null
      const Tag = (node.tag === 'h2' || node.tag === 'h3' || node.tag === 'h4' ? node.tag : 'h3') as 'h2' | 'h3' | 'h4'
      return <Tag key={key}>{node.children?.map(inline)}</Tag>
    }
    case 'list': {
      const Tag = node.listType === 'number' ? 'ol' : 'ul'
      return (
        <Tag key={key} style={{ listStyle: node.listType === 'number' ? 'decimal' : 'disc', paddingInlineStart: '1.25em' }}>
          {node.children?.map((li, i) => <li key={i}>{li.children?.map(inline)}</li>)}
        </Tag>
      )
    }
    case 'upload': {
      const media = typeof node.value === 'object' ? node.value : null
      if (!media?.url) return null
      return (
        <figure key={key}>
          <img src={mediaURL(media.url)!} alt={media.alt ?? ''} width={media.width ?? undefined} height={media.height ?? undefined} loading="lazy" decoding="async" />
        </figure>
      )
    }
    case 'quote':
      return <blockquote key={key}>{node.children?.map(inline)}</blockquote>
    default:
      return null
  }
}

/** Renders the Lexical JSON the CMS stores, limited to the prose elements editors use. */
export function RichText({ value, className = 'prose' }: { value: unknown; className?: string }) {
  const root = (value as { root?: Node } | null)?.root
  if (!root?.children?.length) return null
  return <div className={className}>{root.children.map(block)}</div>
}
