import { i18n } from '../../core/i18n'
import { useState } from 'react'
import { ClipboardList, FileText } from 'lucide-react'
import { Button, Card, ComingSoonButton } from '../../components'
import { formatCurrency, formatDateTime } from '../../lib/formatters'
import { formatSolNumber } from './formatSolNumber'
import type { PendingApprovalRow } from './types'
import { useTranslation } from 'react-i18next'

export interface PendingApprovalsListProps {
  rows: PendingApprovalRow[]
  onApprove: (comparisonId: string) => void
  onReject: (comparisonId: string, reason: string) => void
  isSubmitting: boolean
}

export function PendingApprovalsList({
  rows,
  onApprove,
  onReject,
  isSubmitting,
}: PendingApprovalsListProps) {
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
        [comparisonId]: i18n.t('pendingApprovalsList.rejectionReasonRequired', {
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
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
        <FileText size={14} aria-hidden="true" />
        {t('pendingApprovalsList.count', { count: rows.length })}
      </span>

      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-ink-muted">
        <ClipboardList size={14} aria-hidden="true" />
        {t('pendingApprovalsList.aguardandoSuaDecisaoAprovarOu')}
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-ink-muted">
          {t('pendingApprovalsList.nenhumaComparacaoAguardandoAprovacao')}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <Card
              key={row.comparisonId}
              className="flex flex-col gap-3 border-l-4 border-l-amber-500 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex flex-1 flex-col gap-1">
                <p className="font-semibold text-ink">
                  {formatSolNumber(row.externalRef, row.sequenceNumber)} {row.unitName}
                </p>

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

                {row.note && (
                  <p className="text-sm text-blue-700">
                    {t('shared.note', { note: row.note })}
                  </p>
                )}

                {rejectingId === row.comparisonId && (
                  <div className="flex flex-col gap-1 pt-1">
                    <label
                      htmlFor={`reject-reason-${row.comparisonId}`}
                      className="text-xs text-ink-muted"
                    >
                      {t('pendingApprovalsList.motivoDaRejeicaoObrigatorioPara')}
                    </label>
                    <input
                      id={`reject-reason-${row.comparisonId}`}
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
                      {t('pendingApprovalsList.confirmarRejeicao')}
                    </Button>
                    <Button
                      variant="secondary"
                      className="w-full"
                      disabled={isSubmitting}
                      onClick={() => cancelReject(row.comparisonId)}
                    >
                      {t('pendingApprovalsList.cancelar')}
                    </Button>
                  </>
                ) : (
                  <>
                    <ComingSoonButton
                      label={t('pendingApprovalsList.ver')}
                      variant="info"
                      className="w-full"
                    />
                    <Button
                      className="w-full"
                      disabled={isSubmitting}
                      onClick={() => onApprove(row.comparisonId)}
                    >
                      {t('pendingApprovalsList.aprovar')}
                    </Button>
                    <Button
                      variant="warning"
                      className="w-full"
                      disabled={isSubmitting}
                      onClick={() => startReject(row.comparisonId)}
                    >
                      {t('pendingApprovalsList.rejeitar')}
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
