import { i18n } from '../../core/i18n'
import { formatIsoDateOnly } from '../../lib/formatters'
import { getDeliveryStatus, isActiveDelivery } from './deliveryStatus'
import type { DeliveryOrderRow } from './types'

// Colunas da planilha seguem o idioma ativo da interface.
export type OverdueExportRow = Record<string, string | number>

export function daysLate(expectedDeliveryDate: string, today: Date): number {
  const expected = new Date(`${expectedDeliveryDate}T00:00:00`)
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.floor((todayOnly.getTime() - expected.getTime()) / (1000 * 60 * 60 * 24))
}

export function buildOverdueExportRows(
  orders: DeliveryOrderRow[],
  today: Date,
): OverdueExportRow[] {
  return orders
    .filter(
      (order) =>
        isActiveDelivery(order) && getDeliveryStatus(order, today) === 'atrasado',
    )
    .map((order) => ({
      [i18n.t('export.pc', { ns: 'deliveries' })]: order.orderNumber,
      [i18n.t('export.supplier', { ns: 'deliveries' })]: order.supplierNames.join(', '),
      [i18n.t('export.unit', { ns: 'deliveries' })]: order.unitName,
      [i18n.t('export.expectedDate', { ns: 'deliveries' })]: formatIsoDateOnly(
        order.expectedDeliveryDate,
      ),
      [i18n.t('export.daysLate', { ns: 'deliveries' })]: daysLate(
        order.expectedDeliveryDate,
        today,
      ),
    }))
}
