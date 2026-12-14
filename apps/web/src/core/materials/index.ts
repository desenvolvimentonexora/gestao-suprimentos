import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useLocale } from '../i18n'
import { getDisplayName, getVariantDisplayDescription } from '../../lib/displayName'
import { supabase } from '../../lib/supabase'

// Telas de outros módulos recebem o nome CANÔNICO do material/categoria (via join) e só
// precisam exibi-lo no idioma ativo. Em vez de levar name_i18n por todas as consultas,
// este hook busca uma vez os nomes traduzíveis e resolve pelo nome canônico. Nomes
// canônicos continuam valendo para importação, casamento de PC e buscas.
// Em pt-BR (idioma do cadastro) não há consulta: o nome original é sempre exibido.

type I18n = Record<string, string> | null

interface NamedRow {
  name: string
  name_i18n: I18n
  translate_enabled?: boolean
}

async function fetchDisplayNames(): Promise<{
  materials: NamedRow[]
  categories: NamedRow[]
  variants: { description: string; description_i18n: I18n }[]
}> {
  const [materials, categories, variants] = await Promise.all([
    supabase
      .from('materials')
      .select('name, name_i18n, translate_enabled')
      .is('deleted_at', null),
    supabase.from('supply_categories').select('name, name_i18n').is('deleted_at', null),
    // Só os insumos com tradução ativa (poucos): descrição canônica → tradução.
    supabase
      .from('material_variants')
      .select('description, description_i18n')
      .eq('translate_enabled', true)
      .not('description', 'is', null)
      .is('deleted_at', null),
  ])
  if (materials.error) throw materials.error
  if (categories.error) throw categories.error
  if (variants.error) throw variants.error
  return {
    variants: variants.data.map((row) => ({
      description: row.description as string,
      description_i18n: row.description_i18n as I18n,
    })),
    materials: materials.data.map((row) => ({
      ...row,
      name_i18n: row.name_i18n as I18n,
    })),
    categories: categories.data.map((row) => ({
      ...row,
      name_i18n: row.name_i18n as I18n,
    })),
  }
}

export function useDisplayNames() {
  const locale = useLocale()
  // Chave sob ['materials'] para ser invalidada junto com o cadastro de materiais.
  const query = useQuery({
    queryKey: ['materials', 'display-names'],
    queryFn: fetchDisplayNames,
    enabled: locale !== 'pt-BR',
    staleTime: 5 * 60 * 1000,
  })
  const data = query.data

  const material = useCallback(
    (name: string): string => {
      if (locale === 'pt-BR' || !data) return name
      const found = data.materials.find(
        (row) => row.name === name && row.translate_enabled,
      )
      return found ? getDisplayName(found, locale) : name
    },
    [data, locale],
  )

  const category = useCallback(
    (name: string): string => {
      if (locale === 'pt-BR' || !data) return name
      const found = data.categories.find((row) => row.name === name)
      return found ? getDisplayName(found, locale) : name
    },
    [data, locale],
  )

  const description = useCallback(
    (text: string): string => {
      if (locale === 'pt-BR' || !data) return text
      const found = data.variants.find((row) => row.description === text)
      return found
        ? (getVariantDisplayDescription(
            {
              description: text,
              translate_enabled: true,
              description_i18n: found.description_i18n,
            },
            locale,
          ) ?? text)
        : text
    },
    [data, locale],
  )

  return { material, category, description }
}
