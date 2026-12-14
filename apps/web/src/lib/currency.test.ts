import { afterEach, describe, expect, it } from 'vitest'
import {
  configureCurrency,
  convertAmount,
  getPairQuote,
  toDisplayAmount,
  type ExchangeRate,
} from './currency'

const rates: ExchangeRate[] = [
  {
    base_currency: 'USD',
    quote_currency: 'BRL',
    rate: 5,
    previous_rate: 4.5,
    rate_date: '2026-12-14',
    fetched_at: '',
  },
  {
    base_currency: 'EUR',
    quote_currency: 'BRL',
    rate: 6,
    previous_rate: 6,
    rate_date: '2026-12-14',
    fetched_at: '',
  },
]

afterEach(() => configureCurrency('BRL', []))

describe('currency', () => {
  it('converte BRL para USD/EUR e entre moedas estrangeiras', () => {
    expect(convertAmount(100, 'BRL', 'USD', rates)).toBe(20)
    expect(convertAmount(60, 'BRL', 'EUR', rates)).toBe(10)
    expect(convertAmount(1, 'EUR', 'USD', rates)).toBeCloseTo(1.2)
    expect(convertAmount(10, 'BRL', 'BRL', [])).toBe(10)
  })

  it('sem cotação não converte e mantém a moeda original', () => {
    expect(convertAmount(10, 'BRL', 'USD', [])).toBeNull()
    configureCurrency('USD', [])
    expect(toDisplayAmount(10, 'BRL')).toEqual({ value: 10, currency: 'BRL' })
  })

  it('exibe na moeda do tenant quando há cotação', () => {
    configureCurrency('USD', rates)
    expect(toDisplayAmount(100, 'BRL')).toEqual({ value: 20, currency: 'USD' })
  })

  it('cotação cruzada com variação do dia', () => {
    const usd = getPairQuote('USD', 'BRL', rates)
    expect(usd?.rate).toBe(5)
    expect(usd?.changePercent).toBeCloseTo(11.11, 1)
    expect(getPairQuote('EUR', 'USD', rates)?.rate).toBeCloseTo(1.2)
  })
})
