import type { Locale } from '../core/i18n/locales'

type I18nNames = Partial<Record<string, string>> | null | undefined

interface TranslatableMaterial {
  name: string
  translate_enabled?: boolean | null
  name_i18n?: I18nNames
}

interface TranslatableCategory {
  name: string
  name_i18n?: I18nNames
}

function pick(names: I18nNames, locale: Locale): string | null {
  const value = names?.[locale]?.trim()
  return value ? value : null
}

/**
 * Nome para EXIBIÇÃO. Nunca devolve vazio e nunca substitui o `name`
 * canônico — importação de SOL, casamento de PC do ERP e scripts de
 * importação continuam usando `name`. Use este helper em todo ponto de
 * exibição de material/categoria, nunca `entity.name` direto na tela.
 *
 * - Material: traduzido só se `translate_enabled` e houver tradução no idioma.
 * - Categoria: traduzida se houver tradução curada no idioma.
 * - pt-BR (idioma base do cadastro) sempre mostra o `name` original.
 */
export function getDisplayName(
  entity: TranslatableMaterial | TranslatableCategory,
  locale: Locale,
): string {
  if (locale === 'pt-BR') return entity.name
  if ('translate_enabled' in entity && !entity.translate_enabled) return entity.name
  return pick(entity.name_i18n, locale) ?? entity.name
}

interface TranslatableVariant {
  description: string | null
  translate_enabled?: boolean | null
  description_i18n?: I18nNames
}

/** Descrição do insumo (variante) para EXIBIÇÃO; `description` segue canônica. Null/vazio volta como está. */
export function getVariantDisplayDescription(
  variant: TranslatableVariant,
  locale: Locale,
): string | null {
  if (!variant.description) return variant.description
  return getDisplayName(
    {
      name: variant.description,
      translate_enabled: variant.translate_enabled,
      name_i18n: variant.description_i18n,
    },
    locale,
  )
}

/** Tradução de material guardada com base em um `name` que já foi editado depois. */
export function isTranslationStale(material: {
  name: string
  translate_enabled?: boolean | null
  name_i18n_source?: string | null
}): boolean {
  return (
    Boolean(material.translate_enabled) &&
    material.name_i18n_source != null &&
    material.name_i18n_source !== material.name
  )
}
