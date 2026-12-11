import { i18n } from '../../core/i18n'
import { useState } from 'react'
import { ClipboardList, FileText, Receipt } from 'lucide-react'
import { Badge, Button, Card, ComingSoonButton } from '../../components'
import { formatCurrency, formatDateTime } from '../../lib/formatters'
import { formatSolNumber } from './formatSolNumber'
import type { PendingReleaseRow } from './types'
import { useTranslation } from 'react-i18next'

export interface PendingReleaseListProps {
  rows: PendingReleaseRow[]
  onConfirmPaymentProof: (comparisonId: string) => void
  onRelease: (comparisonId: string) => void
  onReject: (comparisonId: string, reason: string) => void
  onRequestFinancialCharge: (comparisonId: string) => void
  isSubmitting: boolean
}

export function PendingReleaseList({
  rows,
  onConfirmPaymentProof,
  onRelease,
  onReject,
  onRequestFinancialCharge,
  isSubmitting,
}: PendingReleaseListProps) {
  const { t } = useTranslation('comparisons')
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [rejectingId, setRejectingId] = useState<string | null>(null)

  function startReject(comparisonId: string) {
    setErrors((current) => ({ ...current, [comparisonId]: '' }))
    setRejectingId(comparisonId)
  }

  function cancelReject(comparisonId: string) {
    setErrors((current) => ({ ...current, [comparisonId]: '' }))
    setRejectingId(null)
  }

  function handleReject(comparisonId: string) {
    const reason = (reasons[comparisonId] ?? '').trim()
    if (!reason) {
      setErrors((current) => ({
        ...current,
        [comparisonId]: i18n.t('pendingReleaseList.reasonRequired', {
          ns: 'comparisons',
        }),
      }))
      return
    }
    setErrors((current) => ({ ...current, [comparisonId]: '' }))
    setRejectingId(null)
    onReject(comparisonId, reason)
  }

  return (
    <div className="flex flex-col gap-4">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
        <FileText size={14} aria-hidden="true" />
        {t('pendingReleaseList.count', { count: rows.length })}
      </span>

      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-ink-muted">
        <ClipboardList size={14} aria-hidden="true" />
        {t('pendingReleaseList.aguardandoSuaDecisaoLiberarOu')}
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-ink-muted">
          {t('pendingReleaseList.nenhumaComparacaoAprovadaAguardandoLiber')}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => {
            const awaitingProof = !row.paymentProofConfirmedAt
            return (
              <Card
                key={row.comparisonId}
                className="flex flex-col gap-3 border-l-4 border-l-violet-500 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink">
                      {formatSolNumber(row.externalRef, row.sequenceNumber)}{' '}
                      {row.unitName}
                    </p>
                    {awaitingProof && (
                      <Badge className="gap-1 rounded-full border-none bg-amber-100 uppercase text-amber-800">
                        <Receipt size={12} aria-hidden="true" />
                        {t('pendingReleaseList.aguardandoComprovante')}
                      </Badge>
                    )}
                  </div>

                  {row.paymentConditionNote && (
                    <p className="text-sm text-ink-muted">{row.paymentConditionNote}</p>
                  )}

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

                  {row.approvedByName && row.approvedAt && (
                    <p className="text-sm text-emerald-700">
                      {t('pendingReleaseList.approvedBy', {
                        name: row.approvedByName,
                        date: formatDateTime(new Date(row.approvedAt)),
                      })}
                    </p>
                  )}

                  {row.note && (
                    <p className="text-sm text-blue-700">
                      {t('shared.note', { note: row.note })}
                    </p>
                  )}

                  {rejectingId === row.comparisonId && (
                    <div className="flex flex-col gap-1 pt-1">
                      <label
                        htmlFor={`release-reason-${row.comparisonId}`}
                        className="text-xs text-ink-muted"
                      >
                        {t('pendingReleaseList.motivoObrigatorioParaNaoLiberar')}
                      </label>
                      <input
                        id={`release-reason-${row.comparisonId}`}
                        value={reasons[row.comparisonId] ?? ''}
                        onChange={(e) =>
                          setReasons((current) => ({
                            ...current,
                            [row.comparisonId]: e.target.value,
                          }))
                        }
                        className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
                      />
                      {errors[row.comparisonId] && (
                        <p className="text-xs text-accent">{errors[row.comparisonId]}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex w-48 flex-col gap-2">
                  {rejectingId === row.comparisonId ? (
                    <>
                      <Button
                        variant="warning"
                        className="w-full"
                        disabled={isSubmitting}
                        onClick={() => handleReject(row.comparisonId)}
                      >
                        {t('pendingReleaseList.confirmarNaoLiberar')}
                      </Button>
                      <Button
                        variant="secondary"
                        className="w-full"
                        disabled={isSubmitting}
                        onClick={() => cancelReject(row.comparisonId)}
                      >
                        {t('pendingReleaseList.cancelar')}
                      </Button>
                    </>
                  ) : awaitingProof ? (
                    <>
                      <ComingSoonButton
                        label={t('pendingReleaseList.ver')}
                        variant="info"
                        className="w-full"
                      />
                      <Button
                        variant="violet"
                        className="w-full"
                        disabled={isSubmitting}
                        onClick={() => onConfirmPaymentProof(row.comparisonId)}
                      >
                        {t('pendingReleaseList.confirmarComprovante')}
                      </Button>
                      <Button
                        variant="warning"
                        className="w-full"
                        disabled={isSubmitting}
                        onClick={() => startReject(row.comparisonId)}
                      >
                        {t('pendingReleaseList.naoLiberar')}
                      </Button>
                      <Button
                        variant="violet"
                        className="w-full"
                        disabled={isSubmitting}
                        onClick={() => onRequestFinancialCharge(row.comparisonId)}
                      >
                        {t('pendingReleaseList.cobrarFinanceiro')}
                      </Button>
                    </>
                  ) : (
                    <ComingSoonButton
                      label={t('pendingReleaseList.ver')}
                      variant="info"
                      className="w-full"
                    />
                  )}
                  {!awaitingProof && rejectingId !== row.comparisonId && (
                    <Button
                      className="w-full"
                      disabled={isSubmitting}
                      onClick={() => onRelease(row.comparisonId)}
                    >
                      {t('pendingReleaseList.liberar')}
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
