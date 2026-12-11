import { useEffect, useState } from 'react'
import { ComingSoonButton, Toast, type ToastVariant } from '../../components'
import { useSettings, useVocabulary } from '../../core/config'
import { DisparoSolModal } from './DisparoSolModal'
import { ANALYSIS_STATUSES } from './filterAnalysisRequests'
import { filterRequests } from './filterRequests'
import { formatRequestNumber } from './formatRequestNumber'
import { IndicatorCards } from './IndicatorCards'
import { getRequestIndicators } from './requestIndicators'
import { RequestAttachmentsModal } from './RequestAttachmentsModal'
import { RequestFormModal } from './RequestFormModal'
import { RequestsTable } from './RequestsTable'
import {
  useCancelRequest,
  useCreateRequest,
  useDiscardQuotationAttachment,
  useDispatchRequest,
  useMaterialOptions,
  useMaterialsWithSupplierCount,
  useRequestAttachments,
  useRequests,
  useRetryDispatch,
  useSendRequestToNegotiation,
  useUnitOptions,
  useUpdateRequest,
  useUpdateRequestNotes,
  useViewRequestAttachment,
} from './queries'
import type { RequestFormValues, RequestStatus } from './types'
import { useTranslation } from 'react-i18next'
import { i18n } from '../../core/i18n'

export interface DisparoSolicitacoesPageProps {
  tenantId: string
}

function errorMessage(error: unknown): string | null {
  if (!error) return null
  return error instanceof Error
    ? error.message
    : i18n.t('shared.genericActionError', { ns: 'requests' })
}

export function DisparoSolicitacoesPage({ tenantId }: DisparoSolicitacoesPageProps) {
  const { t } = useTranslation('requests')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<RequestStatus | null>(null)
  const [unitFilter, setUnitFilter] = useState<string | null>(null)
  const [formState, setFormState] = useState<
    { mode: 'create' } | { mode: 'edit'; requestId: string } | null
  >(null)
  const [dispatchRequestId, setDispatchRequestId] = useState<string | null>(null)
  const [attachmentsRequestId, setAttachmentsRequestId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ variant: ToastVariant; message: string } | null>(
    null,
  )

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  const settingsQuery = useSettings(tenantId)
  const unitLabel = useVocabulary(settingsQuery.data?.vocabulary).unit

  const requestsQuery = useRequests()
  const unitsQuery = useUnitOptions()
  const materialsQuery = useMaterialOptions()
  const materialsWithSupplierCountQuery = useMaterialsWithSupplierCount()
  const createRequest = useCreateRequest(tenantId)
  const updateRequest = useUpdateRequest(tenantId)
  const dispatchRequest = useDispatchRequest()
  const cancelRequest = useCancelRequest()
  const sendToNegotiation = useSendRequestToNegotiation()
  const updateRequestNotes = useUpdateRequestNotes()
  const retryDispatch = useRetryDispatch()
  const attachmentsQuery = useRequestAttachments(attachmentsRequestId)
  const viewAttachment = useViewRequestAttachment()
  const discardQuotationAttachment = useDiscardQuotationAttachment()

  const requests = requestsQuery.data ?? []
  const units = unitsQuery.data ?? []
  const materials = materialsQuery.data ?? []
  const materialsWithSupplierCount = materialsWithSupplierCountQuery.data ?? []
  // SOLs em análise (aguardando triagem, esclarecimento ou prorrogação) só
  // aparecem no Disparo depois de liberadas — antes disso, ficam só na
  // tela de Análise de Solicitações. Usado pelos indicadores (inclui
  // "Enviadas", que conta quem já foi pra negociação).
  const dispatchableRequests = requests.filter(
    (request) => !ANALYSIS_STATUSES.includes(request.status),
  )
  // Uma vez enviada manualmente pra negociação, a SOL sai da lista do
  // Disparo — só continua existindo na tela de Em Negociação.
  const visibleRequests = dispatchableRequests.filter(
    (request) => request.status !== 'negotiating',
  )
  const filteredRequests = filterRequests(visibleRequests, {
    search,
    status: statusFilter,
    unitId: unitFilter,
  })
  const editingRequest =
    formState?.mode === 'edit'
      ? requests.find((request) => request.id === formState.requestId)
      : undefined
  const dispatchingRequest = requests.find((request) => request.id === dispatchRequestId)
  const attachmentsRequest = requests.find(
    (request) => request.id === attachmentsRequestId,
  )

  function handleSubmit(values: RequestFormValues) {
    if (formState?.mode === 'edit') {
      updateRequest.mutate(
        { requestId: formState.requestId, values },
        { onSuccess: () => setFormState(null) },
      )
    } else {
      createRequest.mutate(values, { onSuccess: () => setFormState(null) })
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      {toast && (
        <div className="fixed right-4 top-4 z-50 w-full max-w-sm">
          <Toast
            variant={toast.variant}
            message={toast.message}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      <div className="bg-gradient-to-b from-primary-dark to-primary px-6 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-semibold text-on-primary">
              {t('disparoSolicitacoesPage.disparoDeSolicitacoes')}
            </h1>
            <div className="flex gap-2">
              <ComingSoonButton
                label={t('disparoSolicitacoesPage.limparNf')}
                variant="on-primary"
              />
              <ComingSoonButton
                label={t('disparoSolicitacoesPage.buscarSolSumida')}
                variant="on-primary"
              />
            </div>
          </div>

          <div className="mt-6">
            <IndicatorCards indicators={getRequestIndicators(dispatchableRequests)} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        <RequestsTable
          requests={filteredRequests}
          units={units}
          today={new Date()}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          unitFilter={unitFilter}
          onUnitFilterChange={setUnitFilter}
          onAddRequest={() => setFormState({ mode: 'create' })}
          onEditRequest={(requestId) => setFormState({ mode: 'edit', requestId })}
          onDispatch={setDispatchRequestId}
          onCancelRequest={(requestId) => cancelRequest.mutate(requestId)}
          onNegotiateDirectly={(requestId) =>
            sendToNegotiation.mutate(requestId, {
              onError: (error) =>
                setToast({ variant: 'error', message: errorMessage(error) ?? '' }),
            })
          }
          onUpdateNotes={(requestId, notes) =>
            updateRequestNotes.mutate({ requestId, notes })
          }
          onRetryDispatch={(requestId) =>
            retryDispatch.mutate(requestId, {
              onSuccess: ({ dispatched }) =>
                setToast({
                  variant: 'success',
                  message: dispatched
                    ? t('shared.autoDispatched')
                    : t('disparoPage.stillBlocked'),
                }),
              onError: (error) =>
                setToast({
                  variant: 'error',
                  message: errorMessage(error) ?? t('disparoPage.retryFailed'),
                }),
            })
          }
          isRetryingDispatch={(requestId) =>
            retryDispatch.isPending && retryDispatch.variables === requestId
          }
          onOpenAttachments={setAttachmentsRequestId}
        />
      </div>

      {formState && (formState.mode === 'create' || editingRequest) && (
        <RequestFormModal
          key={formState.mode === 'edit' ? formState.requestId : 'create'}
          isOpen
          onClose={() => setFormState(null)}
          mode={formState.mode}
          units={units}
          materials={materials}
          unitLabel={unitLabel}
          initialValues={
            editingRequest
              ? {
                  unitId: editingRequest.unitId,
                  neededBy: editingRequest.neededBy ?? '',
                  externalRef: editingRequest.externalRef ?? '',
                  items: editingRequest.items.map((item) => ({
                    materialId: item.materialId,
                    quantity: item.quantity,
                    unitOfMeasure: item.unitOfMeasure ?? '',
                  })),
                }
              : undefined
          }
          onSubmit={handleSubmit}
          isSubmitting={createRequest.isPending || updateRequest.isPending}
        />
      )}

      {dispatchingRequest && (
        <DisparoSolModal
          isOpen
          onClose={() => setDispatchRequestId(null)}
          request={dispatchingRequest}
          materials={materialsWithSupplierCount}
          onSubmit={(values) =>
            dispatchRequest.mutate(
              { requestId: dispatchingRequest.id, values },
              { onSuccess: () => setDispatchRequestId(null) },
            )
          }
          isSubmitting={dispatchRequest.isPending}
        />
      )}

      <RequestAttachmentsModal
        isOpen={Boolean(attachmentsRequest)}
        onClose={() => setAttachmentsRequestId(null)}
        requestLabel={
          attachmentsRequest
            ? formatRequestNumber(
                attachmentsRequest.externalRef,
                attachmentsRequest.sequenceNumber,
              )
            : ''
        }
        attachments={attachmentsQuery.data ?? []}
        isLoading={attachmentsQuery.isLoading}
        onView={(attachment) => viewAttachment.mutate(attachment)}
        onDiscardQuotation={(quotationId) =>
          discardQuotationAttachment.mutate(quotationId)
        }
      />
    </div>
  )
}
