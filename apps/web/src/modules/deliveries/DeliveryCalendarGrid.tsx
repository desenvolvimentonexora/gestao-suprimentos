import {
  DELIVERY_STATUS_BADGE_CLASSES,
  DELIVERY_STATUS_BORDER_CLASSES,
  DELIVERY_STATUS_DOT_CLASSES,
  DELIVERY_STATUS_KEYS,
  getDeliveryStatus,
} from './deliveryStatus'
import { formatIsoDate, type CalendarDay } from './buildCalendarGrid'
import type { DeliveryOrderRow, DeliveryStatus } from './types'
import { useTranslation } from 'react-i18next'

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
const MAX_CHIPS_PER_DAY = 3
const LEGEND_STATUSES: DeliveryStatus[] = [
  'atrasado',
  'hoje',
  'no_prazo',
  'chegou_ar_pendente',
]

export interface DeliveryCalendarGridProps {
  weeks: CalendarDay[][]
  ordersByDate: Map<string, DeliveryOrderRow[]>
  today: Date
  onShowMore: (isoDate: string) => void
  onSelectOrder: (orderId: string) => void
}

export function DeliveryCalendarGrid({
  weeks,
  ordersByDate,
  today,
  onShowMore,
  onSelectOrder,
}: DeliveryCalendarGridProps) {
  const { t } = useTranslation('deliveries')
  const todayIso = formatIsoDate(today)

  return (
    <div className="rounded border border-line">
      <div className="grid grid-cols-7 border-b border-line bg-bg text-xs font-medium text-ink-muted">
        {WEEKDAY_KEYS.map((weekday) => (
          <div key={weekday} className="px-2 py-2 text-center">
            {t(`weekdays.${weekday}`)}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {weeks.flat().map((day) => {
          const ordersOfDay = ordersByDate.get(day.isoDate) ?? []
          const visibleOrders = ordersOfDay.slice(0, MAX_CHIPS_PER_DAY)
          const extraCount = ordersOfDay.length - visibleOrders.length
          const isToday = day.isoDate === todayIso

          return (
            <div
              key={day.isoDate}
              className={`flex min-h-[6rem] flex-col gap-1 border-b border-r border-line p-1 ${
                day.inCurrentMonth ? 'bg-surface' : 'bg-bg'
              }`}
            >
              <span
                className={`self-start text-xs ${
                  isToday
                    ? 'flex h-5 w-5 items-center justify-center rounded-full bg-primary font-medium text-on-primary'
                    : day.inCurrentMonth
                      ? 'text-ink'
                      : 'text-ink-muted'
                }`}
              >
                {day.dayOfMonth}
              </span>

              <div className="flex flex-col gap-1">
                {visibleOrders.map((order) => {
                  const status = getDeliveryStatus(order, today)
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => onSelectOrder(order.id)}
                      title={`${order.orderNumber} · ${order.supplierNames.join(', ')} · ${order.unitName}`}
                      className={`flex items-center gap-1 rounded border-y border-r border-l-4 px-1.5 py-0.5 text-left text-[11px] hover:opacity-80 ${DELIVERY_STATUS_BADGE_CLASSES[status]} ${DELIVERY_STATUS_BORDER_CLASSES[status]}`}
                    >
                      <span className="truncate">
                        {order.orderNumber} · {order.supplierNames[0] ?? '—'}
                      </span>
                      <span className="shrink-0 rounded-full border border-current/30 bg-surface px-1.5 py-px text-[10px] font-semibold">
                        {order.unitName}
                      </span>
                    </button>
                  )
                })}
                {extraCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onShowMore(day.isoDate)}
                    className="self-start text-[11px] text-ink-muted hover:text-ink hover:underline"
                  >
                    {t('deliveryCalendarGrid.more', { count: extraCount })}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-3 py-2 text-xs text-ink-muted">
        <span className="font-medium text-ink">{t('deliveryCalendarGrid.legenda')}</span>
        {LEGEND_STATUSES.map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${DELIVERY_STATUS_DOT_CLASSES[status]}`}
              aria-hidden="true"
            />
            {t(DELIVERY_STATUS_KEYS[status])}
          </span>
        ))}
      </div>
    </div>
  )
}
