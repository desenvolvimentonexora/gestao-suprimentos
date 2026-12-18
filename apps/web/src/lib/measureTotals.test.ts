import { describe, expect, it } from 'vitest'
import { computeMeasureTotals } from './measureTotals'

describe('computeMeasureTotals', () => {
  it('soma quantidade × valor por unidade e conta a cobertura', () => {
    const totals = computeMeasureTotals([
      { quantity: 10, weightKg: 2, lengthMm: 6000 },
      { quantity: 5, weightKg: 1.5, areaM2: 1.44 },
      { quantity: 3 },
    ])
    expect(totals.weight).toEqual({ value: 27.5, covered: 2, total: 3 })
    expect(totals.length).toEqual({ value: 60000, covered: 1, total: 3 })
    expect(totals.area?.value).toBeCloseTo(7.2, 6)
  })

  it('devolve null quando nenhum item tem o valor', () => {
    expect(computeMeasureTotals([{ quantity: 4 }])).toEqual({
      weight: null,
      length: null,
      area: null,
    })
    expect(computeMeasureTotals([])).toEqual({ weight: null, length: null, area: null })
  })
})
