import type { Locale } from '../core/i18n/locales'
import { getActiveLocale } from './formatters'

// Dimensões do insumo são guardadas em milímetros (*_mm). A unidade exibida/digitada
// depende do idioma: inglês usa polegadas (in); português e espanhol usam milímetros (mm).

export type LengthUnit = 'mm' | 'in'

export interface Dimensions {
  length_mm?: number | null
  width_mm?: number | null
  height_mm?: number | null
  diameter_mm?: number | null
}

export const DIMENSION_KEYS = [
  'length_mm',
  'width_mm',
  'height_mm',
  'diameter_mm',
] as const
export type DimensionKey = (typeof DIMENSION_KEYS)[number]

const MM_PER_INCH = 25.4

export function getLengthUnit(locale: Locale = getActiveLocale()): LengthUnit {
  return locale === 'en' ? 'in' : 'mm'
}

/** mm gravado → número na unidade do idioma. */
export function mmToDisplayValue(mm: number, locale: Locale = getActiveLocale()): number {
  return getLengthUnit(locale) === 'in' ? mm / MM_PER_INCH : mm
}

/** Número digitado na unidade do idioma → mm para gravar (3 casas, como a coluna). */
export function displayValueToMm(
  value: number,
  locale: Locale = getActiveLocale(),
): number {
  const mm = getLengthUnit(locale) === 'in' ? value * MM_PER_INCH : value
  return Math.round(mm * 1000) / 1000
}

export function formatLength(mm: number, locale: Locale = getActiveLocale()): string {
  const inches = getLengthUnit(locale) === 'in'
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: inches ? 'inch' : 'millimeter',
    unitDisplay: 'short',
    maximumFractionDigits: inches ? 3 : 1,
  }).format(mmToDisplayValue(mm, locale))
}

/** "C 6.000 mm × L 1.200 mm × Ø 10 mm" — só as dimensões preenchidas; '' se nenhuma. */
export function formatDimensions(
  dims: Dimensions,
  labels: Record<DimensionKey, string>,
  locale: Locale = getActiveLocale(),
): string {
  return DIMENSION_KEYS.filter((k) => dims[k] != null)
    .map((k) => `${labels[k]} ${formatLength(dims[k] as number, locale)}`)
    .join(' × ')
}

/** Comprimento somado (muitos itens): metros em pt/es, pés em en. */
export function formatLengthTotal(
  mm: number,
  locale: Locale = getActiveLocale(),
): string {
  const feet = getLengthUnit(locale) === 'in'
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: feet ? 'foot' : 'meter',
    unitDisplay: 'short',
    maximumFractionDigits: 2,
  }).format(feet ? mm / 304.8 : mm / 1000)
}
