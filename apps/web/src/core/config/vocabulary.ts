import { useTranslation } from 'react-i18next'
import { useLocale, type Locale } from '../i18n'
import type { Vocabulary } from './settingsSchema'

export const VOCABULARY_KEYS = ['unit', 'request', 'supplier', 'material'] as const
export type VocabularyKey = (typeof VOCABULARY_KEYS)[number]
export type ResolvedVocabulary = Record<VocabularyKey, string>

/**
 * Sobrescritas do tenant para o idioma pedido. Formato novo:
 * `{ "pt-BR": { unit: "Obra" }, "en": { unit: "Site" } }`. O formato antigo
 * (plano, `{ unit: "Obra" }`) continua válido e vale como sobrescrita de pt-BR.
 * Sem sobrescrita no idioma, não há fallback para texto de outro idioma:
 * quem completa é o texto base do JSON de idioma.
 */
export function getVocabularyOverrides(
  raw: Vocabulary | undefined,
  locale: Locale,
): Record<string, string> {
  if (!raw) return {}
  const values = Object.values(raw)
  const isNested = values.some((value) => typeof value === 'object' && value !== null)
  if (isNested) {
    const forLocale = (raw as Record<string, unknown>)[locale]
    return typeof forLocale === 'object' && forLocale !== null
      ? (forLocale as Record<string, string>)
      : {}
  }
  return locale === 'pt-BR' ? (raw as Record<string, string>) : {}
}

/** Rótulos de entidade de negócio no idioma ativo: sobrescrita do tenant ou texto base do idioma. */
export function useVocabulary(raw: Vocabulary | undefined): ResolvedVocabulary {
  const locale = useLocale()
  const { t } = useTranslation('common')
  const overrides = getVocabularyOverrides(raw, locale)
  const pick = (key: VocabularyKey) => overrides[key]?.trim() || t(`vocabulary.${key}`)
  return {
    unit: pick('unit'),
    request: pick('request'),
    supplier: pick('supplier'),
    material: pick('material'),
  }
}
