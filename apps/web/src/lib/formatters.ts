import { i18n } from '../core/i18n'
import { toDisplayAmount } from './currency'
import { DEFAULT_LOCALE, isLocale, type Locale } from '../core/i18n/locales'

/** Idioma ativo da interface (pt-BR se ainda não inicializado). */
export function getActiveLocale(): Locale {
  return isLocale(i18n.language) ? i18n.language : DEFAULT_LOCALE
}

// Sem locale explícito, usa o idioma ativo da interface. Moeda vem de
// config.currency — o idioma muda só a formatação, nunca a moeda do cliente.
// Obs.: parsers de Excel/PDF continuam em formato brasileiro (arquivo do ERP).

export function formatDate(date: Date, locale: Locale = getActiveLocale()): string {
  return new Intl.DateTimeFormat(locale).format(date)
}

export function formatLongDate(date: Date, locale: Locale = getActiveLocale()): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(date: Date, locale: Locale = getActiveLocale()): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

/**
 * `currency` é a moeda em que o VALOR está gravado (BRL, vindo do ERP). Se a moeda de
 * exibição do tenant for outra e houver cotação, converte; sem cotação mostra o valor
 * original na moeda original (nunca rotula um número convertido sem taxa).
 */
export function formatCurrency(
  value: number,
  currency: string,
  locale: Locale = getActiveLocale(),
): string {
  const display = toDisplayAmount(value, currency)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: display.currency,
  }).format(display.value)
}

/** Data ISO "AAAA-MM-DD" (sem hora) no idioma ativo, sem deslocar pelo fuso. */
export function formatIsoDateOnly(
  isoDate: string,
  locale: Locale = getActiveLocale(),
): string {
  return new Intl.DateTimeFormat(locale).format(new Date(`${isoDate}T00:00:00`))
}
