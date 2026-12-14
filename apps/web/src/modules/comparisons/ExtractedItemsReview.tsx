import { useDisplayNames } from '../../core/materials'
import { useState } from 'react'
import { Button } from '../../components'
import type { ComparisonRequestItemRow, ExtractedItemReview } from './types'
import { useTranslation } from 'react-i18next'

export interface ExtractedQuotationTerms {
  freight: number | null
  paymentTerms: string | null
}

export interface ExtractedItemsReviewProps {
  items: ExtractedItemReview[]
  requestItems: ComparisonRequestItemRow[]
  freight: number | null
  paymentTerms: string | null
  onConfirm: (items: ExtractedItemReview[], terms: ExtractedQuotationTerms) => void
  onCancel: () => void
  isSubmitting: boolean
  /** Esconde frete/condição de pagamento — usado ao revisar só itens
   * pendentes de uma cotação que já tem esses dados preenchidos, editáveis
   * em outro lugar (a própria tabela de comparação). */
  hideTerms?: boolean
}

function parseNumberInput(value: string): number | null {
  if (value.trim() === '') return null
  const parsed = Number(value)
  return Number.isNaN(parsed) ? null : parsed
}

export function ExtractedItemsReview({
  items,
  requestItems,
  freight,
  paymentTerms,
  onConfirm,
  onCancel,
  isSubmitting,
  hideTerms = false,
}: ExtractedItemsReviewProps) {
  const { t } = useTranslation('comparisons')
  const displayName = useDisplayNames()
  const [rows, setRows] = useState(items)
  const [terms, setTerms] = useState<ExtractedQuotationTerms>({ freight, paymentTerms })
  const [error, setError] = useState<string | null>(null)

  function updateRow(index: number, updates: Partial<ExtractedItemReview>) {
    setRows((current) =>
      current.map((row, i) => (i === index ? { ...row, ...updates } : row)),
    )
  }

  function handleConfirm() {
    if (rows.some((row) => !row.requestItemId)) {
      setError(t('extractedItemsReview.selectAll'))
      return
    }
    setError(null)
    onConfirm(rows, terms)
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">
        {t('extractedItemsReview.confiraOsItensExtraidosDo')}
      </p>

      {!hideTerms && (
        <div className="flex gap-2 border-b border-line pb-3">
          <div className="flex w-32 flex-col gap-1">
            <label htmlFor="review-freight" className="text-xs text-ink-muted">
              {t('extractedItemsReview.frete')}
            </label>
            <input
              id="review-freight"
              type="number"
              step="any"
              value={terms.freight ?? ''}
              onChange={(e) =>
                setTerms((current) => ({
                  ...current,
                  freight: parseNumberInput(e.target.value),
                }))
              }
              className="rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <label htmlFor="review-payment-terms" className="text-xs text-ink-muted">
              {t('extractedItemsReview.condicaoDePagamento')}
            </label>
            <input
              id="review-payment-terms"
              type="text"
              value={terms.paymentTerms ?? ''}
              onChange={(e) =>
                setTerms((current) => ({
                  ...current,
                  paymentTerms: e.target.value.trim() === '' ? null : e.target.value,
                }))
              }
              className="rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
            />
          </div>
        </div>
      )}

      {rows.map((row, index) => (
        <div key={index} className="flex items-end gap-2 border-b border-line pb-2">
          <div className="flex-1">
            <p className="text-sm text-ink">{row.description}</p>
            <p className="text-xs text-ink-muted">
              {t('extractedItemsReview.confidence', {
                percent: Math.round(row.confidence * 100),
              })}
            </p>
          </div>

          <div className="flex w-40 flex-col gap-1">
            <label htmlFor={`review-item-${index}`} className="text-xs text-ink-muted">
              {t('extractedItemsReview.itemDoSistema')}
            </label>
            <select
              id={`review-item-${index}`}
              value={row.requestItemId ?? ''}
              onChange={(e) =>
                updateRow(index, { requestItemId: e.target.value || null })
              }
              className="rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
            >
              <option value="">{t('extractedItemsReview.selecione')}</option>
              {requestItems.map((requestItem) => (
                <option key={requestItem.id} value={requestItem.id}>
                  {requestItem.materialDescription
                    ? displayName.description(requestItem.materialDescription)
                    : displayName.material(requestItem.materialName)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex w-28 flex-col gap-1">
            <label htmlFor={`review-price-${index}`} className="text-xs text-ink-muted">
              {t('extractedItemsReview.precoUnitario')}
            </label>
            <input
              id={`review-price-${index}`}
              type="number"
              step="any"
              value={row.unitPrice}
              onChange={(e) => updateRow(index, { unitPrice: Number(e.target.value) })}
              className="rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
            />
          </div>

          <div className="flex w-24 flex-col gap-1">
            <label
              htmlFor={`review-lead-time-${index}`}
              className="text-xs text-ink-muted"
            >
              {t('extractedItemsReview.prazoDias')}
            </label>
            <input
              id={`review-lead-time-${index}`}
              type="number"
              value={row.leadTimeDays ?? ''}
              onChange={(e) =>
                updateRow(index, {
                  leadTimeDays: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
            />
          </div>
        </div>
      ))}

      {error && <p className="text-xs text-accent">{error}</p>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('extractedItemsReview.cancelar')}
        </Button>
        <Button type="button" onClick={handleConfirm} disabled={isSubmitting}>
          {t('extractedItemsReview.confirmarItens')}
        </Button>
      </div>
    </div>
  )
}
