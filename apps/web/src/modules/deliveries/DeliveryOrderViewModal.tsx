import { useDisplayNames } from '../../core/materials'
import { displayUnitLabel, formatDisplayQuantity } from '../../lib/measureUnit'
import { MeasureTotals, Modal, Spinner } from '../../components'
import { formatCurrency, formatDate } from '../../lib/formatters'
import { computeOrderTotal } from './computeOrderTotal'
import { filterPendingItems } from './filterPendingItems'
import { formatSubpedidoLabel } from './formatSubpedidoLabel'
import type { DeliveryOrderDetail } from './types'
import { useTranslation } from 'react-i18next'

// Pedidos vêm do ERP em reais; o idioma muda só a formatação.
function formatCurrencyBRL(value: number): string {
  return formatCurrency(value, 'BRL')
}

function formatDateOnly(isoDate: string): string {
  return formatDate(new Date(`${isoDate}T00:00:00`))
}

export interface DeliveryOrderViewModalProps {
  isOpen: boolean
  order: DeliveryOrderDetail | undefined
  onClose: () => void
}

export function DeliveryOrderViewModal({
  isOpen,
  order,
  onClose,
}: DeliveryOrderViewModalProps) {
  const { t } = useTranslation('deliveries')
  const displayName = useDisplayNames()
  if (!order) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title={t('deliveryOrderViewModal.pedido')}>
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      </Modal>
    )
  }

  const pendingItems = filterPendingItems(order.items)
  const total = computeOrderTotal(order.items)

  const metadata: [string, string][] = [
    [t('deliveryOrderViewModal.center'), order.unitName],
    [t('deliveryOrderViewModal.orderDate'), formatDate(new Date(order.createdAt))],
    [
      t('deliveryOrderViewModal.requestedDelivery'),
      order.neededBy ? formatDateOnly(order.neededBy) : '—',
    ],
    [
      t('deliveryOrderViewModal.orderDelivery'),
      formatDateOnly(order.expectedDeliveryDate),
    ],
    [t('deliveryOrderViewModal.subOrders'), String(order.items.length)],
    [t('deliveryOrderViewModal.pendingItems'), String(pendingItems.length)],
    [t('deliveryOrderViewModal.totalValue'), formatCurrencyBRL(total)],
    [t('deliveryOrderViewModal.negotiatedBy'), order.negotiatorName ?? '—'],
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('deliveryOrderViewModal.detailedTitle', { number: order.orderNumber })}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {metadata.map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-ink-muted">{label}</p>
              <p className="text-sm font-medium text-ink">{value}</p>
            </div>
          ))}
        </div>

        <MeasureTotals items={order.items} />

        <div>
          <p className="mb-2 text-sm font-medium text-ink">
            {t('deliveryOrderViewModal.insumosPendentes')}
          </p>
          {pendingItems.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {t('deliveryOrderViewModal.nenhumItemPendenteTodosOs')}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-ink-muted">
                    <th className="py-1 pr-3 font-medium">
                      {t('deliveryOrderViewModal.subpedido')}
                    </th>
                    <th className="py-1 pr-3 font-medium">
                      {t('deliveryOrderViewModal.codigo')}
                    </th>
                    <th className="py-1 pr-3 font-medium">
                      {t('deliveryOrderViewModal.descricao')}
                    </th>
                    <th className="py-1 pr-3 font-medium">
                      {t('deliveryOrderViewModal.qtd')}
                    </th>
                    <th className="py-1 pr-3 font-medium">
                      {t('deliveryOrderViewModal.unidade')}
                    </th>
                    <th className="py-1 pr-3 font-medium">
                      {t('deliveryOrderViewModal.valor')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, index) => {
                    if (item.deliveredAt) return null
                    return (
                      <tr key={item.id} className="text-ink">
                        <td className="py-1 pr-3">
                          {formatSubpedidoLabel(order.orderNumber, index)}
                        </td>
                        <td className="py-1 pr-3">{item.materialCode ?? '—'}</td>
                        <td className="py-1 pr-3">
                          {item.materialDescription
                            ? displayName.description(item.materialDescription)
                            : displayName.material(item.materialName)}
                        </td>
                        <td className="py-1 pr-3">
                          {formatDisplayQuantity(item.quantity, item.unitOfMeasure)}
                        </td>
                        <td className="py-1 pr-3">
                          {displayUnitLabel(item.unitOfMeasure) ?? '—'}
                        </td>
                        <td className="py-1 pr-3">
                          {formatCurrencyBRL(item.quantity * item.unitPrice)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
