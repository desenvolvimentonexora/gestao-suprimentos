import { DEFAULT_LOCALE, type Locale } from '../core/i18n/locales'

// O locale é opcional para não quebrar chamadas existentes; as telas devem
// passar o idioma ativo (useLocale). Moeda vem de config.currency — o idioma
// muda só a formatação, nunca a moeda do cliente.

export function formatDate(date: Date, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(locale).format(date)
}

export function formatLongDate(date: Date, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(date: Date, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

export function formatCurrency(
  value: number,
  currency: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value)
}
