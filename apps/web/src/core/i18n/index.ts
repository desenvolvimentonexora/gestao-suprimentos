import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import { DEFAULT_LOCALE, isLocale, type Locale } from './locales'
import ptBRCommon from '../../locales/pt-BR/common.json'
import ptBRRegistry from '../../locales/pt-BR/registry.json'
import ptBRAuth from '../../locales/pt-BR/auth.json'
import ptBRHome from '../../locales/pt-BR/home.json'
import ptBRSuprimentos from '../../locales/pt-BR/suprimentos.json'
import ptBRUnits from '../../locales/pt-BR/units.json'
import ptBRTasks from '../../locales/pt-BR/tasks.json'
import ptBRDeliveries from '../../locales/pt-BR/deliveries.json'
import ptBRQuotations from '../../locales/pt-BR/quotations.json'
import ptBRRequests from '../../locales/pt-BR/requests.json'
import ptBRComparisons from '../../locales/pt-BR/comparisons.json'
import ptBRSuppliers from '../../locales/pt-BR/suppliers.json'
import ptBRAdmin from '../../locales/pt-BR/admin.json'
import enCommon from '../../locales/en/common.json'
import enRegistry from '../../locales/en/registry.json'
import enAuth from '../../locales/en/auth.json'
import enHome from '../../locales/en/home.json'
import enSuprimentos from '../../locales/en/suprimentos.json'
import enUnits from '../../locales/en/units.json'
import enTasks from '../../locales/en/tasks.json'
import enDeliveries from '../../locales/en/deliveries.json'
import enQuotations from '../../locales/en/quotations.json'
import enRequests from '../../locales/en/requests.json'
import enComparisons from '../../locales/en/comparisons.json'
import enSuppliers from '../../locales/en/suppliers.json'
import enAdmin from '../../locales/en/admin.json'
import esCommon from '../../locales/es/common.json'
import esRegistry from '../../locales/es/registry.json'
import esAuth from '../../locales/es/auth.json'
import esHome from '../../locales/es/home.json'
import esSuprimentos from '../../locales/es/suprimentos.json'
import esUnits from '../../locales/es/units.json'
import esTasks from '../../locales/es/tasks.json'
import esDeliveries from '../../locales/es/deliveries.json'
import esQuotations from '../../locales/es/quotations.json'
import esRequests from '../../locales/es/requests.json'
import esComparisons from '../../locales/es/comparisons.json'
import esSuppliers from '../../locales/es/suppliers.json'
import esAdmin from '../../locales/es/admin.json'

// Um namespace por módulo (common, home, suppliers...). Cada módulo extraído
// acrescenta seus três JSONs aqui. O pt-BR é a fonte de verdade das chaves:
// o tipo abaixo vem dele e o teste de paridade exige as mesmas chaves em en/es.
export const resources = {
  'pt-BR': {
    common: ptBRCommon,
    registry: ptBRRegistry,
    auth: ptBRAuth,
    home: ptBRHome,
    suprimentos: ptBRSuprimentos,
    units: ptBRUnits,
    tasks: ptBRTasks,
    deliveries: ptBRDeliveries,
    quotations: ptBRQuotations,
    requests: ptBRRequests,
    comparisons: ptBRComparisons,
    suppliers: ptBRSuppliers,
    admin: ptBRAdmin,
  },
  en: {
    common: enCommon,
    registry: enRegistry,
    auth: enAuth,
    home: enHome,
    suprimentos: enSuprimentos,
    units: enUnits,
    tasks: enTasks,
    deliveries: enDeliveries,
    quotations: enQuotations,
    requests: enRequests,
    comparisons: enComparisons,
    suppliers: enSuppliers,
    admin: enAdmin,
  },
  es: {
    common: esCommon,
    registry: esRegistry,
    auth: esAuth,
    home: esHome,
    suprimentos: esSuprimentos,
    units: esUnits,
    tasks: esTasks,
    deliveries: esDeliveries,
    quotations: esQuotations,
    requests: esRequests,
    comparisons: esComparisons,
    suppliers: esSuppliers,
    admin: esAdmin,
  },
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

// Idioma padrão do tenant (settings.default_locale). Conteúdo enviado a terceiros
// (e-mail/WhatsApp ao fornecedor) usa este idioma, não o do usuário logado.
let tenantDefaultLocale: Locale = DEFAULT_LOCALE
export function setTenantDefaultLocale(locale: Locale): void {
  tenantDefaultLocale = locale
}
export function getTenantDefaultLocale(): Locale {
  return tenantDefaultLocale
}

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
