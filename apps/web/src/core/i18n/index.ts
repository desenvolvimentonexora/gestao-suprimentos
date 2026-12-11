import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import { DEFAULT_LOCALE, isLocale, type Locale } from './locales'
import ptBRCommon from '../../locales/pt-BR/common.json'
import enCommon from '../../locales/en/common.json'
import esCommon from '../../locales/es/common.json'

// Um namespace por módulo (common, home, suppliers...). Cada módulo extraído
// acrescenta seus três JSONs aqui. O pt-BR é a fonte de verdade das chaves:
// o tipo abaixo vem dele e o teste de paridade exige as mesmas chaves em en/es.
export const resources = {
  'pt-BR': { common: ptBRCommon },
  en: { common: enCommon },
  es: { common: esCommon },
} as const

export const defaultNS = 'common'

void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  defaultNS,
  ns: Object.keys(resources[DEFAULT_LOCALE]),
  interpolation: { escapeValue: false }, // o React já escapa
  returnNull: false,
})

export function setLocale(locale: Locale): Promise<unknown> {
  document.documentElement.lang = locale
  return i18n.changeLanguage(locale)
}

/** Idioma ativo, sempre um valor suportado. */
export function useLocale(): Locale {
  const { i18n: instance } = useTranslation()
  return isLocale(instance.language) ? instance.language : DEFAULT_LOCALE
}

export { i18n, useTranslation }
export * from './locales'
