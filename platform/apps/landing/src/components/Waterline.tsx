import type { Fact } from './view'

/** The chalk band at the waterline: the facts an investor reads first, stencilled. */
export function Waterline({ facts, swapKey }: { facts: Fact[]; swapKey?: string | number }) {
  return (
    <div className="waterline">
      <dl key={swapKey} className={`wrap waterline__facts${swapKey !== undefined ? ' swap' : ''}`}>
        {facts.map((f) => (
          <div className="fact" key={f.label}>
            <dt className="label">{f.label}</dt>
            <dd className="figures">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
