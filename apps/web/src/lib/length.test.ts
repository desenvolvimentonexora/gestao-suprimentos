import { describe, expect, it } from 'vitest'
import {
  displayValueToMm,
  formatDimensions,
  formatLength,
  getLengthUnit,
  mmToDisplayValue,
} from './length'

describe('length', () => {
  it('mm em pt-BR e es; polegadas em en', () => {
    expect(getLengthUnit('pt-BR')).toBe('mm')
    expect(getLengthUnit('es')).toBe('mm')
    expect(getLengthUnit('en')).toBe('in')
  })

  it('converte entre mm e polegadas nos dois sentidos', () => {
    expect(mmToDisplayValue(25.4, 'en')).toBeCloseTo(1, 6)
    expect(mmToDisplayValue(25.4, 'pt-BR')).toBe(25.4)
    expect(displayValueToMm(2, 'en')).toBe(50.8)
    expect(displayValueToMm(10, 'pt-BR')).toBe(10)
  })

  it('formata com a unidade do idioma', () => {
    expect(formatLength(25.4, 'en')).toMatch(/1\s?in/)
    expect(formatLength(10, 'pt-BR')).toMatch(/10\s?mm/)
  })

  it('lista só as dimensões preenchidas', () => {
    const labels = { length_mm: 'C', width_mm: 'L', height_mm: 'A', diameter_mm: 'Ø' }
    expect(
      formatDimensions({ length_mm: 6000, diameter_mm: 10 }, labels, 'pt-BR'),
    ).toMatch(/^C .*mm × Ø 10\s?mm$/)
    expect(formatDimensions({}, labels, 'pt-BR')).toBe('')
  })
})
