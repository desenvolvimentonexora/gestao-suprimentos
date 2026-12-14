import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { isStale, parseSeries, seriesUrl } from './logic.ts'

Deno.test('parseSeries devolve a última taxa e a anterior', () => {
  const body = { rates: { '2026-12-10': { BRL: 5.7 }, '2026-12-14': { BRL: 5.76 }, '2026-12-11': { BRL: 5.73 } } }
  assertEquals(parseSeries(body, 'BRL'), { rate: 5.76, previousRate: 5.73, rateDate: '2026-12-14' })
})

Deno.test('parseSeries com um só dia não tem taxa anterior; vazio devolve null', () => {
  assertEquals(parseSeries({ rates: { '2026-12-14': { BRL: 5.76 } } }, 'BRL')?.previousRate, null)
  assertEquals(parseSeries({}, 'BRL'), null)
})

Deno.test('isStale: faltando par ou mais de 12 h', () => {
  const now = new Date('2026-12-14T12:00:00Z')
  const fresh = { fetched_at: '2026-12-14T08:00:00Z' }
  assertEquals(isStale([fresh], now), true)
  assertEquals(isStale([fresh, fresh], now), false)
  assertEquals(isStale([fresh, { fetched_at: '2026-12-13T08:00:00Z' }], now), true)
})

Deno.test('seriesUrl monta a consulta com base e cotação', () => {
  assertEquals(
    seriesUrl('USD', 'BRL', new Date('2026-12-14T12:00:00Z')),
    'https://api.frankfurter.dev/v1/2026-12-04..?base=USD&symbols=BRL',
  )
})
