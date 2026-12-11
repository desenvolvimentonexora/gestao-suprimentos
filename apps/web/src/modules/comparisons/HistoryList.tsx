import { Badge, Card } from '../../components'
import type { ComparisonStatus, HistoryRow } from './types'
import { useTranslation } from 'react-i18next'

const STATUS_KEYS = {
  released: 'historyList.released',
  rejected: 'historyList.rejected',
} as const satisfies Partial<Record<ComparisonStatus, string>>

export interface HistoryListProps {
  rows: HistoryRow[]
}

export function HistoryList({ rows }: HistoryListProps) {
  const { t } = useTranslation('comparisons')
  if (rows.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        {t('historyList.nenhumaComparacaoNoHistoricoAinda')}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <Card key={row.comparisonId} className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">{row.unitName}</p>
            <Badge>
              {row.status in STATUS_KEYS
                ? t(STATUS_KEYS[row.status as keyof typeof STATUS_KEYS])
                : row.status}
            </Badge>
          </div>
          <p className="text-xs text-ink-muted">{row.externalRef ?? '—'}</p>
          {row.rejectionReason && (
            <p className="text-xs text-ink-muted">{row.rejectionReason}</p>
          )}
          {row.order && (
            <p className="text-xs text-ink-muted">
              {t('historyList.orderLine', {
                number: row.order.orderNumber,
                status:
                  row.order.status === 'issued'
                    ? t('historyList.issued')
                    : t('historyList.cancelled'),
              })}
            </p>
          )}
        </Card>
      ))}
    </div>
  )
}
