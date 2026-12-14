// Moeda de exibição e conversão. Os valores do sistema são gravados em BRL (ERP);
// settings.currency só escolhe em que moeda aparecem. Estado de módulo (como o
// idioma do tenant): o AppRoot configura e os formatadores leem.

export const SUPPORTED_CURRENCIES = ['BRL', 'EUR', 'USD'] as const
export type Currency = (typeof SUPPORTED_CURRENCIES)[number]

export function isCurrency(value: unknown): value is Currency {
  return (
    typeof value === 'string' &&
    (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
  )
}

/** Cotação de mercado: 1 `base` vale `rate` `quote` (ex.: USD→BRL = 5,76). */
export interface ExchangeRate {
  base_currency: string
  quote_currency: string
  rate: number
  previous_rate: number | null
  rate_date: string
  fetched_at: string
}

let displayCurrency: Currency = 'BRL'
let rates: ExchangeRate[] = []

export function configureCurrency(
  currency: string | undefined,
  nextRates: ExchangeRate[] | undefined,
) {
  displayCurrency = isCurrency(currency) ? currency : 'BRL'
  rates = nextRates ?? []
}

export function getDisplayCurrency(): Currency {
  return displayCurrency
}

function brlPer(currency: string, list: ExchangeRate[]): number | null {
  if (currency === 'BRL') return 1
  const direct = list.find(
    (r) => r.base_currency === currency && r.quote_currency === 'BRL',
  )
  if (direct) return direct.rate
  const inverse = list.find(
    (r) => r.base_currency === 'BRL' && r.quote_currency === currency,
  )
  return inverse ? 1 / inverse.rate : null
}

/** Converte `value` de `from` para `to`. null se faltar cotação (nunca chuta taxa). */
export function convertAmount(
  value: number,
  from: string,
  to: string,
  list: ExchangeRate[] = rates,
): number | null {
  if (from === to) return value
  const fromBrl = brlPer(from, list)
  const toBrl = brlPer(to, list)
  if (fromBrl == null || toBrl == null) return null
  return (value * fromBrl) / toBrl
}

/** Valor e moeda para exibir: convertido para a moeda do tenant ou, sem cotação, o original. */
export function toDisplayAmount(
  value: number,
  sourceCurrency: string,
): { value: number; currency: string } {
  const converted = convertAmount(value, sourceCurrency, displayCurrency)
  return converted == null
    ? { value, currency: sourceCurrency }
    : { value: converted, currency: displayCurrency }
}

/** Cotação cruzada para a faixa (EUR/USD sai de EUR/BRL ÷ USD/BRL), com a variação do dia. */
export function getPairQuote(
  base: string,
  quote: string,
  list: ExchangeRate[] = rates,
): { rate: number; changePercent: number | null } | null {
  const rate = convertAmount(1, base, quote, list)
  if (rate == null) return null
  const previousList = list
    .filter((r) => r.previous_rate != null)
    .map((r) => ({ ...r, rate: r.previous_rate as number }))
  const previous =
    previousList.length === list.length
      ? convertAmount(1, base, quote, previousList)
      : null
  return { rate, changePercent: previous ? ((rate - previous) / previous) * 100 : null }
}
