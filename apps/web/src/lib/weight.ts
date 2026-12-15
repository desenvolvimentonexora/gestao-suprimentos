import type { Locale } from '../core/i18n/locales'
import { getActiveLocale } from './formatters'

// Peso do insumo é guardado em kg (weight_kg). A unidade exibida/digitada depende do
// idioma: inglês usa libras (lb); português e espanhol usam quilogramas (kg).

export type WeightUnit = 'kg' | 'lb'

const LB_PER_KG = 2.20462262185

export function getWeightUnit(locale: Locale = getActiveLocale()): WeightUnit {
  return locale === 'en' ? 'lb' : 'kg'
}

/** kg gravado → número na unidade do idioma. */
export function kgToDisplayValue(kg: number, locale: Locale = getActiveLocale()): number {
  return getWeightUnit(locale) === 'lb' ? kg * LB_PER_KG : kg
}

/** Número digitado na unidade do idioma → kg para gravar (4 casas, como a coluna). */
export function displayValueToKg(
  value: number,
  locale: Locale = getActiveLocale(),
): number {
  const kg = getWeightUnit(locale) === 'lb' ? value / LB_PER_KG : value
  return Math.round(kg * 10000) / 10000
}

export function formatWeight(kg: number, locale: Locale = getActiveLocale()): string {
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: getWeightUnit(locale) === 'lb' ? 'pound' : 'kilogram',
    unitDisplay: 'short',
    maximumFractionDigits: 3,
  }).format(kgToDisplayValue(kg, locale))
}
