import { useEffect, useState } from 'react'
import { ClipboardCheck, Pencil } from 'lucide-react'
import { Badge, Button, Card, ComingSoonButton, Modal } from '../../components'
import { useUserPermissions } from '../../core/permissions'
import { ComparisonIdentificationHeader } from './ComparisonIdentificationHeader'
import { ComparisonNotes } from './ComparisonNotes'
import { ComparisonTable } from './ComparisonTable'
import { HistoryList } from './HistoryList'
import { OrderImportModal } from './OrderImportModal'
import { OrdersQueueModal } from './OrdersQueueModal'
import { PendingApprovalsSection } from './PendingApprovalsSection'
import { PendingReleaseSection } from './PendingReleaseSection'
import { ReviewUnmatchedItemsModal } from './ReviewUnmatchedItemsModal'
import {
  useComparableRequests,
  useGetOrCreateDraftComparison,
  useHistory,
  usePendingApprovals,
  usePendingReleases,
  useReleasedAwaitingOrder,
  useSendToApproval,
  useSetComparisonWinner,
  useUpdateComparisonNotes,
  useUpdateQuotationTerms,
} from './queries'
import { useTranslation } from 'react-i18next'

type QueueView = 'approvals' | 'releases' | 'orders' | 'history' | null

export interface ComparisonPageProps {
  tenantId: string
  userId: string
}

function queueLabel(label: string, count: number | undefined): string {
  return count === undefined ? label : `${label} (${count})`
}

export function ComparisonPage({ tenantId, userId }: ComparisonPageProps) {
  const { t } = useTranslation('comparisons')
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null)
  const [createdComparisonIds, setCreatedComparisonIds] = useState<
    Record<string, string>
  >({})
  const [queueView, setQueueView] = useState<QueueView>(null)
  const [orderImportOpen, setOrderImportOpen] = useState(false)
  const [reviewingQuotation, setReviewingQuotation] = useState<{
    comparisonId: string
    quotationId: string
    supplierName: string
  } | null>(null)

  const requestsQuery = useComparableRequests()
  const getOrCreateDraftComparison = useGetOrCreateDraftComparison(tenantId, userId)
  const setComparisonWinner = useSetComparisonWinner(tenantId)
  const updateQuotationTerms = useUpdateQuotationTerms()
  const updateComparisonNotes = useUpdateComparisonNotes()
  const sendToApproval = useSendToApproval()
  const permissionsQuery = useUserPermissions(userId)
  const canApprove = (permissionsQuery.data ?? []).includes('comparisons.approve')
  const pendingApprovalsQuery = usePendingApprovals(canApprove)
  const pendingReleasesQuery = usePendingReleases(canApprove)
  const releasedAwaitingOrderQuery = useReleasedAwaitingOrder(true)
  const historyQuery = useHistory(true)

  const requests = requestsQuery.data ?? []
  const expandedRequest =
    requests.find((request) => request.requestId === expandedRequestId) ?? null

  useEffect(() => {
    if (
      !expandedRequest ||
      expandedRequest.comparisonId ||
      createdComparisonIds[expandedRequest.requestId]
    ) {
      return
    }
    getOrCreateDraftComparison.mutate(expandedRequest.requestId, {
      onSuccess: (comparisonId) =>
        setCreatedComparisonIds((current) => ({
          ...current,
          [expandedRequest.requestId]: comparisonId,
        })),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só deve rodar quando a requisição expandida muda, não a cada render do mutation
  }, [expandedRequest?.requestId, expandedRequest?.comparisonId])

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-gradient-to-b from-primary-dark to-primary px-6 py-8">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-2xl font-semibold text-on-primary">
            {t('comparisonPage.novaEqualizacao')}
          </h1>

          <div className="mt-4 flex flex-wrap gap-2">
            {canApprove && (
              <Button
                variant={queueView === 'approvals' ? 'primary' : 'on-primary'}
                onClick={() =>
                  setQueueView(queueView === 'approvals' ? null : 'approvals')
                }
              >
                {queueLabel(
                  t('comparisonPage.queueApprovals'),
                  pendingApprovalsQuery.data?.length,
                )}
              </Button>
            )}
            {canApprove && (
              <Button
                variant={queueView === 'releases' ? 'primary' : 'on-primary'}
                onClick={() => setQueueView(queueView === 'releases' ? null : 'releases')}
              >
                {queueLabel(
                  t('comparisonPage.queueReleases'),
                  pendingReleasesQuery.data?.length,
                )}
              </Button>
            )}
            <Button
              variant={queueView === 'orders' ? 'primary' : 'on-primary'}
              onClick={() => setQueueView(queueView === 'orders' ? null : 'orders')}
            >
              {queueLabel(
                t('comparisonPage.queueOrders'),
                releasedAwaitingOrderQuery.data?.length,
              )}
            </Button>
            <Button
              variant={queueView === 'history' ? 'primary' : 'on-primary'}
              onClick={() => setQueueView(queueView === 'history' ? null : 'history')}
            >
              {queueLabel(t('comparisonPage.history'), historyQuery.data?.length)}
            </Button>
            <Button variant="on-primary" onClick={() => setOrderImportOpen(true)}>
              {t('comparisonPage.importarPedidos')}
            </Button>
          </div>
        </div>
      </div>

      {canApprove && (
        <Modal
          isOpen={queueView === 'approvals'}
          onClose={() => setQueueView(null)}
          title={t('comparisonPage.filaDeAprovacoes')}
          icon={ClipboardCheck}
          titleClassName="text-amber-800"
        >
          <PendingApprovalsSection />
        </Modal>
      )}

      {canApprove && (
        <Modal
          isOpen={queueView === 'releases'}
          onClose={() => setQueueView(null)}
          title={t('comparisonPage.filaDeAlteracoes')}
          icon={Pencil}
          titleClassName="text-blue-700"
        >
          <PendingReleaseSection />
        </Modal>
      )}

      <OrdersQueueModal
        isOpen={queueView === 'orders'}
        onClose={() => setQueueView(null)}
      />

      <OrderImportModal
        isOpen={orderImportOpen}
        onClose={() => setOrderImportOpen(false)}
        tenantId={tenantId}
      />

      <Modal
        isOpen={queueView === 'history'}
        onClose={() => setQueueView(null)}
        title={t('comparisonPage.historico')}
      >
        <HistoryList rows={historyQuery.data ?? []} />
      </Modal>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {!expandedRequestId && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Card className="border-primary">
                <p className="text-sm font-medium text-ink">
                  {t('comparisonPage.equalizacaoPadrao')}
                </p>
                <p className="text-xs text-ink-muted">
                  {t('comparisonPage.compareCotacoesItemAItem')}
                </p>
              </Card>
              <Card className="opacity-50">
                <p className="text-sm font-medium text-ink">
                  {t('comparisonPage.detalhadaItensA')}
                </p>
                <p className="text-xs text-ink-muted">
                  {t('comparisonPage.emBreveDependeDeClassificacao')}
                </p>
              </Card>
              <Card className="opacity-50">
                <p className="text-sm font-medium text-ink">
                  {t('comparisonPage.pelaConcorrencia')}
                </p>
                <p className="text-xs text-ink-muted">
                  {t('comparisonPage.emBreveModuloFuturoDo')}
                </p>
              </Card>
            </div>

            <label className="mt-3 flex items-center gap-2 text-sm text-ink-muted opacity-50">
              <input type="checkbox" disabled />
              {t('comparisonPage.anexarFotoDoProdutoPor')}
            </label>
          </>
        )}

        <div className="mt-6 flex flex-col gap-3">
          {requests.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {t('comparisonPage.nenhumaRequisicaoProntaParaEqualizar')}
            </p>
          ) : (
            requests.map((request) => {
              const isExpanded = expandedRequestId === request.requestId
              const comparisonId =
                request.comparisonId ?? createdComparisonIds[request.requestId] ?? null
              const requestHasWinner = Boolean(request.winningQuotationId)
              const isEditable = request.comparisonStatus !== 'pending_approval'

              return (
                <div
                  key={request.requestId}
                  className="overflow-hidden rounded-md border border-line"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedRequestId((current) =>
                        current === request.requestId ? null : request.requestId,
                      )
                    }
                    className="block w-full text-left"
                  >
                    <ComparisonIdentificationHeader
                      externalRef={request.externalRef}
                      sequenceNumber={request.sequenceNumber}
                      unitName={request.unitName}
                      createdByName={request.createdByName}
                      createdAt={request.createdAt}
                    />
                  </button>

                  {request.comparisonStatus === 'pending_approval' && (
                    <div className="bg-surface px-4 pb-2">
                      <Badge>{t('comparisonPage.aguardandoAprovacao')}</Badge>
                    </div>
                  )}

                  {isExpanded && (
                    <div className="flex flex-col gap-4 border-t border-line bg-bg px-4 pt-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <ComingSoonButton
                          label={t('comparisonPage.imprimir')}
                          variant="secondary"
                        />
                        <ComingSoonButton
                          label={t('comparisonPage.excel')}
                          variant="secondary"
                        />
                        <ComingSoonButton
                          label={t('comparisonPage.pedido')}
                          variant="secondary"
                        />
                        <ComingSoonButton
                          label={t('comparisonPage.editar')}
                          variant="secondary"
                          disabled={!isEditable}
                        />
                        <Button
                          variant="accent"
                          disabled={
                            !(
                              Boolean(comparisonId) &&
                              requestHasWinner &&
                              request.comparisonStatus !== 'pending_approval'
                            )
                          }
                          onClick={() => {
                            if (!comparisonId) return
                            sendToApproval.mutate(comparisonId)
                          }}
                        >
                          {t('comparisonPage.enviarPAprovacao')}
                        </Button>
                        <ComingSoonButton
                          label={t('comparisonPage.nova')}
                          variant="secondary"
                        />
                      </div>

                      {/* -mx-4 cancela o p-4 do container pai só aqui, pra tabela e
                          observações encostarem nas bordas do card em vez de ficar com
                          faixa de respiro dos lados; gap-4 repõe o espaço entre as duas
                          que se perde ao virarem filhas de uma mesma div. */}
                      <div className="-mx-4 flex flex-col gap-4">
                        <ComparisonTable
                          requestItems={request.requestItems}
                          quotations={request.quotations}
                          isEditable={isEditable}
                          onWinnerChange={(quotationId) => {
                            if (!comparisonId) return
                            if (!isEditable) return
                            const quotation =
                              request.quotations.find(
                                (q) => q.quotationId === quotationId,
                              ) ?? null
                            setComparisonWinner.mutate({
                              comparisonId,
                              quotation,
                              requestItems: request.requestItems,
                            })
                          }}
                          onUpdateQuotationTerms={(quotationId, terms) => {
                            updateQuotationTerms.mutate({ quotationId, terms })
                          }}
                          onReviewUnmatchedItems={(quotationId) => {
                            if (!comparisonId) return
                            const quotation = request.quotations.find(
                              (q) => q.quotationId === quotationId,
                            )
                            setReviewingQuotation({
                              comparisonId,
                              quotationId,
                              supplierName: quotation?.supplierName ?? '',
                            })
                          }}
                        />

                        {comparisonId && (
                          <ComparisonNotes
                            key={comparisonId}
                            notes={request.notes}
                            onUpdateNotes={(notes) =>
                              updateComparisonNotes.mutate({ comparisonId, notes })
                            }
                          />
                        )}
                      </div>

                      <ReviewUnmatchedItemsModal
                        isOpen={
                          reviewingQuotation !== null &&
                          request.quotations.some(
                            (q) => q.quotationId === reviewingQuotation.quotationId,
                          )
                        }
                        onClose={() => setReviewingQuotation(null)}
                        tenantId={tenantId}
                        comparisonId={reviewingQuotation?.comparisonId ?? null}
                        quotationId={reviewingQuotation?.quotationId ?? null}
                        supplierName={reviewingQuotation?.supplierName ?? ''}
                        requestItems={request.requestItems}
                      />
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
