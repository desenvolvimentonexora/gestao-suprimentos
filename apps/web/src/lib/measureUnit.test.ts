import { describe, expect, it } from 'vitest'
import {
  displayUnitLabel,
  formatDisplayQuantity,
  toDisplayQuantity,
  toDisplayUnitPrice,
} from './measureUnit'

describe('measureUnit', () => {
  it('pt-BR e es não convertem nada', () => {
    expect(toDisplayQuantity(10, 'm', 'pt-BR')).toEqual({ quantity: 10, unit: 'm' })
    expect(toDisplayUnitPrice(5, 'kg', 'es')).toBe(5)
    expect(formatDisplayQuantity(12.5, 'm²', 'pt-BR')).toBe('12.5')
  })

  it('en converte as unidades métricas conhecidas', () => {
    expect(toDisplayQuantity(1, 'kg', 'en').unit).toBe('lb')
    expect(toDisplayQuantity(1, 'kg', 'en').quantity).toBeCloseTo(2.2046, 3)
    expect(toDisplayQuantity(10, 'm', 'en').unit).toBe('ft')
    expect(toDisplayQuantity(1, 'm²', 'en').unit).toBe('ft²')
    expect(toDisplayQuantity(1, 'M2', 'en').unit).toBe('ft²')
    expect(toDisplayQuantity(1, 'Litros', 'en').unit).toBe('gal')
    expect(toDisplayQuantity(25.4, 'mm', 'en').quantity).toBeCloseTo(1, 6)
  })

  it('unidades desconhecidas ou vazias passam sem alteração', () => {
    expect(toDisplayQuantity(3, 'cx', 'en')).toEqual({ quantity: 3, unit: 'cx' })
    expect(toDisplayQuantity(3, 'caixa c/ 1,44 m²', 'en').unit).toBe('caixa c/ 1,44 m²')
    expect(toDisplayQuantity(3, null, 'en')).toEqual({ quantity: 3, unit: null })
    expect(displayUnitLabel(undefined, 'en')).toBeNull()
  })

  it('o preço unitário acompanha a unidade: total não muda', () => {
    const qty = toDisplayQuantity(100, 'kg', 'en')
    const price = toDisplayUnitPrice(10, 'kg', 'en')
    expect(qty.quantity * price).toBeCloseTo(100 * 10, 6)
  })

  it('formata a quantidade convertida no idioma', () => {
    expect(formatDisplayQuantity(1, 'kg', 'en')).toBe('2.2')
  })
})
