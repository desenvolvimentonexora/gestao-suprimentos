import { useTranslation } from 'react-i18next'
import { useLocale } from '../../core/i18n'
import { formatArea } from '../../lib/area'
import { formatLengthTotal } from '../../lib/length'
import {
  computeMeasureTotals,
  type MeasureItem,
  type MeasureTotal,
} from '../../lib/measureTotals'
import { formatWeight } from '../../lib/weight'

export interface MeasureTotalsProps {
  items: MeasureItem[]
  className?: string
}

// Linha de totais físicos (peso, comprimento, área) de uma lista de itens. Só aparecem as
// medidas que algum item tem; se nem todos os itens têm, o total é marcado como parcial.
export function MeasureTotals({ items, className }: MeasureTotalsProps) {
  const { t } = useTranslation('common')
  const locale = useLocale()
  const totals = computeMeasureTotals(items)

  const parts: { key: string; label: string; text: string; total: MeasureTotal }[] = []
  if (totals.weight) {
    parts.push({
      key: 'weight',
      label: t('measureTotals.weight'),
      text: formatWeight(totals.weight.value, locale),
      total: totals.weight,
    })
  }
  if (totals.length) {
    parts.push({
      key: 'length',
      label: t('measureTotals.length'),
      text: formatLengthTotal(totals.length.value, locale),
      total: totals.length,
    })
  }
  if (totals.area) {
    parts.push({
      key: 'area',
      label: t('measureTotals.area'),
      text: formatArea(totals.area.value, locale),
      total: totals.area,
    })
  }
  if (parts.length === 0) return null

  return (
    <ul
      aria-label={t('measureTotals.title')}
      className={`flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink ${className ?? ''}`}
    >
      {parts.map((part) => (
        <li key={part.key}>
          <span className="text-ink-muted">{part.label}: </span>
          <span className="font-medium">{part.text}</span>
          {part.total.covered < part.total.total && (
            <span className="ml-1 text-xs text-ink-muted">
              {t('measureTotals.partial', {
                covered: part.total.covered,
                total: part.total.total,
              })}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
