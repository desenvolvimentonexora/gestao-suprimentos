import { getTenantDefaultLocale, i18n, type Locale } from '../../core/i18n'
import { formatIsoDateOnly } from '../../lib/formatters'
// A mensagem vai ao fornecedor: usa o idioma padrão do tenant, não o do usuário logado.
const tFor = (locale: Locale) => i18n.getFixedT(locale, 'requests')

export interface ExtensionMessageInput {
  currentNeededBy: string | null
  newNeededBy: string
  reason: string
}

export function buildExtensionMessage(
  { currentNeededBy, newNeededBy, reason }: ExtensionMessageInput,
  locale: Locale = getTenantDefaultLocale(),
): string {
  const t = tFor(locale)
  const currentText = currentNeededBy
    ? formatIsoDateOnly(currentNeededBy, locale)
    : t('extensionMessage.notInformed')
  return [
    t('extensionMessage.intro', { current: currentText }),
    '',
    t('extensionMessage.proposing', { date: formatIsoDateOnly(newNeededBy, locale) }),
    '',
    t('extensionMessage.reason', { reason }),
    '',
    t('extensionMessage.confirm'),
  ].join('\n')
}
