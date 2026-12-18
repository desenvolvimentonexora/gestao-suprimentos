import { useDisplayNames } from '../../core/materials'
import { MeasureTotals } from '../../components'
import { displayUnitLabel, formatDisplayQuantity } from '../../lib/measureUnit'
import { formatDate as formatDateValue, formatIsoDateOnly } from '../../lib/formatters'
import { formatItemReference } from './formatItemReference'
import type { RequestItemRow } from './types'
import { useTranslation } from 'react-i18next'

function formatDate(value: string): string {
  return formatDateValue(new Date(value))
}

function formatDateOnly(value: string): string {
  return formatIsoDateOnly(value)
}

export interface RequestItemsTableProps {
  displayNumber: string
  unitName: string
  items: RequestItemRow[]
  neededBy: string | null
  createdAt: string
  /** Valor da coluna "Dias" — é por SOL, não por item, então o mesmo texto repete em toda linha. */
  diasValue: string
}

// Tabela de itens da SOL expandida — compartilhada entre Análise de
// Solicitações e Disparo de Solicitações (mesmas colunas nas duas telas,
// fidelidade visual com a referência da Ampla).
export function RequestItemsTable({
  displayNumber,
  unitName,
  items,
  neededBy,
  createdAt,
  diasValue,
}: RequestItemsTableProps) {
  const { t } = useTranslation('requests')
  const displayName = useDisplayNames()
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-bg">
          <tr className="divide-x divide-ink-muted/20 border-b-2 border-ink-muted/30 text-ink">
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.centro')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.insumoSub')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.sit')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.especificacao')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.unid')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.qtd')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.solicitacao')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.entregaSol')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.dataSolic')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.dataAut')}
            </th>
            <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wide">
              {t('requestItemsTable.dias')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-muted/20">
          {items.map((item, index) => (
            <tr key={item.id} className="divide-x divide-ink-muted/20 text-ink">
              <td className="px-3 py-2">{unitName}</td>
              <td className="px-3 py-2">
                {item.materialCode ?? displayName.material(item.materialName)}
              </td>
              <td className="px-3 py-2">{item.statusCode ?? '—'}</td>
              <td className="px-3 py-2">{item.materialDescription ?? '—'}</td>
              <td className="px-3 py-2">{displayUnitLabel(item.unitOfMeasure) ?? '—'}</td>
              <td className="px-3 py-2">
                {formatDisplayQuantity(item.quantity, item.unitOfMeasure)}
              </td>
              <td className="px-3 py-2">{formatItemReference(displayNumber, index)}</td>
              <td className="px-3 py-2">{neededBy ? formatDateOnly(neededBy) : '—'}</td>
              <td className="px-3 py-2">{formatDate(createdAt)}</td>
              <td className="px-3 py-2">
                {item.authorizedAt ? formatDateOnly(item.authorizedAt) : '—'}
              </td>
              <td className="px-3 py-2">{diasValue}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <MeasureTotals items={items} className="border-t border-line px-3 py-2" />
    </div>
  )
}
