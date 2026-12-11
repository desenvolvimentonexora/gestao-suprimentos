import { Button } from '../../components'
import { RequestCard } from './RequestCard'
import { STATUS_KEYS } from './requestStatusLabels'
import type { RequestRow, RequestStatus, UnitOption } from './types'
import { useTranslation } from 'react-i18next'

// SOLs em análise não aparecem nesta tela (a página já as filtra fora antes
// de chegar aqui), então não faz sentido oferecê-las como opção de filtro.
// O mesmo vale pra "Em negociação": uma vez enviada manualmente pra lá, a
// SOL sai da lista do Disparo (só continua existindo em Em Negociação).
const DISPATCH_STATUS_FILTER_OPTIONS: RequestStatus[] = [
  'draft',
  'open',
  'released_to_dispatch',
  'quoted',
  'cancelled',
]

export interface RequestsTableProps {
  requests: RequestRow[]
  units: UnitOption[]
  today: Date
  search: string
  onSearchChange: (value: string) => void
  statusFilter: RequestStatus | null
  onStatusFilterChange: (value: RequestStatus | null) => void
  unitFilter: string | null
  onUnitFilterChange: (value: string | null) => void
  onAddRequest: () => void
  onEditRequest: (requestId: string) => void
  onDispatch: (requestId: string) => void
  onCancelRequest: (requestId: string) => void
  onNegotiateDirectly: (requestId: string) => void
  onUpdateNotes: (requestId: string, notes: string) => void
  onRetryDispatch: (requestId: string) => void
  isRetryingDispatch: (requestId: string) => boolean
  onOpenAttachments: (requestId: string) => void
}

export function RequestsTable({
  requests,
  units,
  today,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  unitFilter,
  onUnitFilterChange,
  onAddRequest,
  onEditRequest,
  onDispatch,
  onCancelRequest,
  onNegotiateDirectly,
  onUpdateNotes,
  onRetryDispatch,
  isRetryingDispatch,
  onOpenAttachments,
}: RequestsTableProps) {
  const { t } = useTranslation('requests')
  function handleCancel(request: RequestRow) {
    if (window.confirm(t('requestsTable.confirmCancel', { unit: request.unitName }))) {
      onCancelRequest(request.id)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 flex-wrap gap-2">
          <input
            type="search"
            placeholder={t('requestsTable.buscarPorUnidadeOuN')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <select
            aria-label={t('requestsTable.filtrarPorStatus')}
            value={statusFilter ?? ''}
            onChange={(e) =>
              onStatusFilterChange((e.target.value || null) as RequestStatus | null)
            }
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">{t('requestsTable.todosOsStatus')}</option>
            {DISPATCH_STATUS_FILTER_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {t(STATUS_KEYS[status])}
              </option>
            ))}
          </select>
          <select
            aria-label={t('requestsTable.filtrarPorUnidade')}
            value={unitFilter ?? ''}
            onChange={(e) => onUnitFilterChange(e.target.value || null)}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">{t('requestsTable.todosOsCentros')}</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={onAddRequest}>{t('requestsTable.novaRequisicao')}</Button>
      </div>

      {requests.length === 0 ? (
        <p className="text-sm text-ink-muted">
          {t('requestsTable.nenhumaRequisicaoAindaImporteUma')}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              today={today}
              onEditRequest={onEditRequest}
              onDispatch={onDispatch}
              onCancelRequest={handleCancel}
              onNegotiateDirectly={onNegotiateDirectly}
              onUpdateNotes={onUpdateNotes}
              onRetryDispatch={onRetryDispatch}
              isRetryingDispatch={isRetryingDispatch(request.id)}
              onOpenAttachments={onOpenAttachments}
            />
          ))}
        </div>
      )}
    </div>
  )
}
