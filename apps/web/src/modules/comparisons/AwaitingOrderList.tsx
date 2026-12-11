import { CheckCircle2 } from 'lucide-react'
import { Card, ComingSoonButton } from '../../components'
import { formatCurrency, formatDateTime } from '../../lib/formatters'
import { formatSolNumber } from './formatSolNumber'
import type { ReleasedComparisonRow } from './types'
import { useTranslation } from 'react-i18next'

export interface AwaitingOrderListProps {
  rows: ReleasedComparisonRow[]
}

export function AwaitingOrderList({ rows }: AwaitingOrderListProps) {
  const { t } = useTranslation('comparisons')
  return (
    <div className="flex flex-col gap-4">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
        <CheckCircle2 size={14} aria-hidden="true" />
        {t('awaitingOrderList.count', { count: rows.length })}
      </span>

      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-ink-muted">
        <CheckCircle2 size={14} aria-hidden="true" />
        {t('awaitingOrderList.liberadasProntoParaPedido')}
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-ink-muted">
          {t('awaitingOrderList.nenhumaComparacaoLiberadaAguardandoPedid')}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <Card
              key={row.comparisonId}
              className="flex flex-col gap-3 border-l-4 border-l-emerald-500 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex flex-1 flex-col gap-1">
                <p className="font-semibold text-ink">
                  {formatSolNumber(row.externalRef, row.sequenceNumber)} {row.unitName}
                </p>

                {row.submittedByName && row.submittedAt && (
                  <p className="text-xs text-ink-muted">
                    {t('shared.byOn', {
                      name: row.submittedByName,
                      date: formatDateTime(new Date(row.submittedAt)),
                    })}
                  </p>
                )}

                <p className="text-sm text-ink">
                  {t('shared.summary', {
                    total: formatCurrency(row.totalValue, 'BRL'),
                    items: t('shared.itens', { count: row.itemCount }),
                    suppliers: t('shared.fornecedores', { count: row.supplierCount }),
                  })}
                </p>

                {row.releasedByName && row.releasedAt && (
                  <p className="text-sm text-emerald-700">
                    {t('awaitingOrderList.releasedBy', {
                      name: row.releasedByName,
                      date: formatDateTime(new Date(row.releasedAt)),
                    })}
                  </p>
                )}

                {row.note && (
                  <p className="text-sm text-blue-700">
                    {t('shared.note', { note: row.note })}
                  </p>
                )}
              </div>

              <ComingSoonButton
                label={t('awaitingOrderList.ver')}
                variant="info"
                className="w-48"
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
