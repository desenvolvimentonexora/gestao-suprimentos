import { getTenantDefaultLocale, i18n, type Locale } from '../../core/i18n'
import { formatLongDate } from '../../lib/formatters'
import { daysLate } from './buildOverdueExportRows'
import { getDeliveryStatus } from './deliveryStatus'

export interface CobrancaMessage {
  subject: string
  body: string
}

export interface CobrancaOrderInfo {
  orderNumber: string
  unitName: string
  expectedDeliveryDate: string
  deliveredAt: string | null
}

// A mensagem vai para o fornecedor: usa o idioma padrão do tenant, não o do usuário logado.
export function buildCobrancaMessage(
  order: CobrancaOrderInfo,
  supplierName: string,
  today: Date,
  locale: Locale = getTenantDefaultLocale(),
): CobrancaMessage {
  const t = i18n.getFixedT(locale, 'deliveries')
  const subject = t('cobranca.subject', { number: order.orderNumber })
  const formattedDate = formatLongDate(
    new Date(`${order.expectedDeliveryDate}T00:00:00`),
    locale,
  )
  const status = getDeliveryStatus(order, today)
  const lateNote =
    status === 'atrasado'
      ? t('cobranca.lateNote', { count: daysLate(order.expectedDeliveryDate, today) })
      : ''

  const body = t('cobranca.body', {
    supplier: supplierName,
    number: order.orderNumber,
    unit: order.unitName,
    date: formattedDate,
    lateNote,
  })

  return { subject, body }
}
