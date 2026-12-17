import type { Locale } from '../core/i18n/locales'
import { getActiveLocale } from './formatters'

// Área do insumo é guardada em m² (area_m2). A unidade exibida/digitada depende do
// idioma: inglês usa pés quadrados (ft²); português e espanhol usam metros quadrados (m²).

export type AreaUnit = 'm²' | 'ft²'

const FT2_PER_M2 = 10.7639104167

export function getAreaUnit(locale: Locale = getActiveLocale()): AreaUnit {
  return locale === 'en' ? 'ft²' : 'm²'
}

/** m² gravado → número na unidade do idioma. */
export function m2ToDisplayValue(m2: number, locale: Locale = getActiveLocale()): number {
  return getAreaUnit(locale) === 'ft²' ? m2 * FT2_PER_M2 : m2
}

/** Número digitado na unidade do idioma → m² para gravar (4 casas, como a coluna). */
export function displayValueToM2(value: number, locale: Locale = getActiveLocale()): number {
  const m2 = getAreaUnit(locale) === 'ft²' ? value / FT2_PER_M2 : value
  return Math.round(m2 * 10000) / 10000
}

export function formatArea(m2: number, locale: Locale = getActiveLocale()): string {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(
    m2ToDisplayValue(m2, locale),
  )
  return `${number} ${getAreaUnit(locale)}`
}
