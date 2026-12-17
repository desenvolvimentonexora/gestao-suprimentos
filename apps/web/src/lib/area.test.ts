import { describe, expect, it } from 'vitest'
import { displayValueToM2, formatArea, getAreaUnit, m2ToDisplayValue } from './area'

describe('area', () => {
  it('m² em pt-BR e es; ft² em en', () => {
    expect(getAreaUnit('pt-BR')).toBe('m²')
    expect(getAreaUnit('es')).toBe('m²')
    expect(getAreaUnit('en')).toBe('ft²')
  })

  it('converte entre m² e ft² nos dois sentidos', () => {
    expect(m2ToDisplayValue(1, 'en')).toBeCloseTo(10.7639, 3)
    expect(displayValueToM2(10.7639104167, 'en')).toBe(1)
    expect(displayValueToM2(1.44, 'pt-BR')).toBe(1.44)
  })

  it('formata com a unidade do idioma', () => {
    expect(formatArea(1.44, 'pt-BR')).toBe('1,44 m²')
    expect(formatArea(1, 'en')).toBe('10.76 ft²')
  })
})
