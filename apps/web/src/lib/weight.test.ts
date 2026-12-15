import { describe, expect, it } from 'vitest'
import { displayValueToKg, formatWeight, getWeightUnit, kgToDisplayValue } from './weight'

describe('weight', () => {
  it('kg em pt-BR e es; lb em en', () => {
    expect(getWeightUnit('pt-BR')).toBe('kg')
    expect(getWeightUnit('es')).toBe('kg')
    expect(getWeightUnit('en')).toBe('lb')
  })

  it('converte entre kg e lb nos dois sentidos', () => {
    expect(kgToDisplayValue(1, 'en')).toBeCloseTo(2.2046, 3)
    expect(kgToDisplayValue(50, 'pt-BR')).toBe(50)
    expect(displayValueToKg(2.2046226, 'en')).toBeCloseTo(1, 3)
    expect(displayValueToKg(50, 'pt-BR')).toBe(50)
  })

  it('formata com a unidade do idioma', () => {
    expect(formatWeight(12.5, 'pt-BR')).toMatch(/12,5\s?kg/)
    expect(formatWeight(1, 'en')).toMatch(/2\.205\s?lb/)
  })
})
