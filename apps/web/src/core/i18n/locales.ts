export const SUPPORTED_LOCALES = ['pt-BR', 'en', 'es'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'pt-BR'

/** Rótulo de cada idioma, sempre no próprio idioma (não muda com o idioma ativo). */
export const LOCALE_NAMES: Record<Locale, string> = {
  'pt-BR': 'Português (Brasil)',
  en: 'English',
  es: 'Español',
}

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value)
  )
}

/** Converte "pt", "en-US", "es-MX" etc. em um idioma suportado; null se não houver correspondência. */
export function matchLocale(value: string | null | undefined): Locale | null {
  if (!value) return null
  if (isLocale(value)) return value
  const base = value.toLowerCase().split('-')[0]
  if (base === 'pt') return 'pt-BR'
  if (base === 'en') return 'en'
  if (base === 'es') return 'es'
  return null
}

/** Ordem de resolução: escolha do usuário → padrão do tenant → idioma do navegador → pt-BR. */
export function resolveLocale(options: {
  userLocale?: string | null
  tenantDefault?: string | null
  browserLocale?: string | null
}): Locale {
  return (
    matchLocale(options.userLocale) ??
    matchLocale(options.tenantDefault) ??
    matchLocale(options.browserLocale) ??
    DEFAULT_LOCALE
  )
}
