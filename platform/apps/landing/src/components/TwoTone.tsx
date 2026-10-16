import { Fragment } from 'react'

/**
 * The house heading device: a charcoal phrase followed by a gold one
 * ("La Maison Exclusives in *Abu Dhabi*"). Editors mark the gold half with
 * asterisks in the CMS, so the emphasis is content rather than markup.
 */
export function TwoTone({ text, tone = 'gold' }: { text: string; tone?: 'gold' | 'gold-ink' }) {
  const parts = text.split(/\*([^*]+)\*/g)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className={tone}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

/** The same emphasis stripped back to plain text, for titles, alt text and metadata. */
export const plain = (text: string) => text.replace(/\*/g, '')
