// Regras puras da cotação de câmbio (sem rede/banco) — testáveis em Deno.

export const PAIRS = [
  { base: 'USD', quote: 'BRL' },
  { base: 'EUR', quote: 'BRL' },
] as const

// Frankfurter publica uma vez por dia útil; 12 h evita chamadas a cada visita.
export const STALE_AFTER_MS = 12 * 60 * 60 * 1000

export interface RateRow {
  base_currency: string
  quote_currency: string
  rate: number
  previous_rate: number | null
  rate_date: string
  fetched_at: string
}

export function isStale(rows: Pick<RateRow, 'fetched_at'>[], now: Date): boolean {
  if (rows.length < PAIRS.length) return true
  const oldest = Math.min(...rows.map((row) => new Date(row.fetched_at).getTime()))
  return now.getTime() - oldest > STALE_AFTER_MS
}

// Série do Frankfurter: { rates: { "2026-12-11": { BRL: 5.73 }, ... } } → última taxa e a anterior.
export function parseSeries(
  body: { rates?: Record<string, Record<string, number>> },
  quote: string,
): { rate: number; previousRate: number | null; rateDate: string } | null {
  const dates = Object.keys(body.rates ?? {}).sort()
  const valid = dates.filter((date) => typeof body.rates![date][quote] === 'number')
  if (valid.length === 0) return null
  const last = valid[valid.length - 1]
  const prev = valid.length > 1 ? valid[valid.length - 2] : null
  return {
    rate: body.rates![last][quote],
    previousRate: prev ? body.rates![prev][quote] : null,
    rateDate: last,
  }
}

export function seriesUrl(base: string, quote: string, now: Date): string {
  const from = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  return `https://api.frankfurter.dev/v1/${from}..?base=${base}&symbols=${quote}`
}
