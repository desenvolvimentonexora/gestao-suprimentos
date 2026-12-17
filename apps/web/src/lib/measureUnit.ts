import type { Locale } from '../core/i18n/locales'
import { getActiveLocale } from './formatters'

// A unidade de compra (requisição, cotação, pedido, insumo) é texto livre e os valores
// ficam sempre como foram cadastrados (m, kg, ...). Em inglês a EXIBIÇÃO converte as
// unidades métricas conhecidas para as imperiais; unidades desconhecidas (un, cx, pç,
// "caixa c/ 1,44 m²") passam sem alteração. O preço unitário acompanha a conversão.

interface Conversion {
  /** Quantidade na unidade imperial = quantidade métrica × factor. */
  factor: number
  unit: string
}

// Chave: unidade normalizada (minúscula, sem espaços/pontos, ²/³ → 2/3).
const IMPERIAL: Record<string, Conversion> = {
  m: { factor: 3.280839895, unit: 'ft' },
  cm: { factor: 1 / 2.54, unit: 'in' },
  mm: { factor: 1 / 25.4, unit: 'in' },
  m2: { factor: 10.7639104167, unit: 'ft²' },
  m3: { factor: 35.3146667215, unit: 'ft³' },
  kg: { factor: 2.20462262185, unit: 'lb' },
  g: { factor: 0.0352739619, unit: 'oz' },
  l: { factor: 0.264172052, unit: 'gal' },
}

const ALIASES: Record<string, string> = {
  mt: 'm',
  mts: 'm',
  metro: 'm',
  metros: 'm',
  metroquadrado: 'm2',
  metrosquadrados: 'm2',
  metrocubico: 'm3',
  metroscubicos: 'm3',
  quilo: 'kg',
  quilos: 'kg',
  kilo: 'kg',
  lt: 'l',
  lts: 'l',
  litro: 'l',
  litros: 'l',
}

function normalize(unit: string): string {
  const key = unit
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/[.\s]/g, '')
  return ALIASES[key] ?? key
}

function conversionFor(
  unit: string | null | undefined,
  locale: Locale,
): Conversion | null {
  if (!unit || locale !== 'en') return null
  return IMPERIAL[normalize(unit)] ?? null
}

export interface DisplayQuantity {
  quantity: number
  unit: string | null
}

/** Quantidade e unidade para exibição no idioma ativo. */
export function toDisplayQuantity(
  quantity: number,
  unit: string | null | undefined,
  locale: Locale = getActiveLocale(),
): DisplayQuantity {
  const conv = conversionFor(unit, locale)
  if (!conv) return { quantity, unit: unit ?? null }
  return { quantity: quantity * conv.factor, unit: conv.unit }
}

/** Preço por unidade de compra, reescrito para a unidade exibida (valor ainda na moeda original). */
export function toDisplayUnitPrice(
  unitPrice: number,
  unit: string | null | undefined,
  locale: Locale = getActiveLocale(),
): number {
  const conv = conversionFor(unit, locale)
  return conv ? unitPrice / conv.factor : unitPrice
}

/** Só a unidade, para colunas que mostram a unidade separada da quantidade. */
export function displayUnitLabel(
  unit: string | null | undefined,
  locale: Locale = getActiveLocale(),
): string | null {
  return conversionFor(unit, locale)?.unit ?? unit ?? null
}

/** Quantidade como texto; sem conversão devolve o número cru, como antes. */
export function formatDisplayQuantity(
  quantity: number,
  unit: string | null | undefined,
  locale: Locale = getActiveLocale(),
): string {
  const conv = conversionFor(unit, locale)
  if (!conv) return String(quantity)
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(
    quantity * conv.factor,
  )
}
