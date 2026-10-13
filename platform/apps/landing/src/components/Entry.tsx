import type { Fact } from './view'

/** A catalogue entry: label over value, ruled in hairlines. */
export function Entry({ facts, className = '' }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={`entry-facts ${className}`}>
      {facts.map((f) => (
        <div key={f.label}>
          <dt className="label">{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}
