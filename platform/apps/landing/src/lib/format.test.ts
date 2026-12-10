import { describe, expect, it } from 'vitest'

import { bedrooms, planShorthand, priceLabel, quarter, size } from './format'

const strip = (s: string | null) => s?.replace(/[⁦⁩]/g, '')

describe('investor-facing formats', () => {
  it('writes prices in investor shorthand, in both scripts', () => {
    expect(priceLabel({ priceFrom: 15_500_000, priceOnRequest: false, currency: 'AED' }, 'en')).toBe('From AED 15.5M')
    // A starting price is quoted as published: 1.75M must not round up to 1.8M.
    expect(priceLabel({ priceFrom: 1_750_000, priceOnRequest: false, currency: 'AED' }, 'en')).toBe('From AED 1.75M')
    // Compact numbers keep a no-break space so "15.5" never wraps away from "مليون".
    expect(priceLabel({ priceFrom: 15_500_000, priceOnRequest: false, currency: 'AED' }, 'ar').replace(/\u00a0/g, ' ')).toBe('يبدأ من 15.5 مليون درهم')
    expect(priceLabel({ priceFrom: null, priceOnRequest: true, currency: 'AED' }, 'en')).toBe('On request')
  })

  it('isolates numeric ranges so Arabic text cannot reverse them', () => {
    const ar = bedrooms({ bedroomsFrom: 4, bedroomsTo: 6 }, 'ar')!
    expect(ar.startsWith('⁦')).toBe(true)
    expect(strip(ar)).toBe('4–6')
    expect(strip(bedrooms({ bedroomsFrom: 0, bedroomsTo: 3 }, 'en'))).toBe('Studio–3')
    expect(strip(size({ sizeFrom: 958, sizeTo: 4800 }, 'en'))).toBe('958–4,800 ft²')
    expect(size({ sizeFrom: 441, sizeTo: null }, 'en')).toBe('From 441 ft²')
  })

  it('states handover as a quarter and plans as shorthand', () => {
    expect(quarter('2029-10-01', 'en')).toBe('Q4 2029')
    const plan = [{ label: 'a', percent: 5 }, { label: 'b', percent: 60 }, { label: 'c', percent: 35 }]
    expect(strip(planShorthand(plan))).toBe('5/60/35')
    expect(strip(planShorthand(plan, ' / '))).toBe('5 / 60 / 35')
    // Isolated, so Arabic text cannot reorder the milestones.
    expect(planShorthand(plan)!.startsWith('\u2066')).toBe(true)
  })
})
