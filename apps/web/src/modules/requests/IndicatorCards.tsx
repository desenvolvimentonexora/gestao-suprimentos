import { useTranslation } from 'react-i18next'
import { Card } from '../../components'
import type { RequestIndicators } from './requestIndicators'

const CARDS = [
  { key: 'ativas', labelKey: 'indicators.ativas' },
  { key: 'pendentes', labelKey: 'indicators.pendentes' },
  { key: 'enviadas', labelKey: 'indicators.enviadas' },
  { key: 'concluidas', labelKey: 'indicators.concluidas' },
] as const satisfies { key: keyof RequestIndicators; labelKey: string }[]

export interface IndicatorCardsProps {
  indicators: RequestIndicators
}

export function IndicatorCards({ indicators }: IndicatorCardsProps) {
  const { t } = useTranslation('requests')
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {CARDS.map(({ key, labelKey }) => (
        <Card key={key} className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            {t(labelKey)}
          </span>
          <span className="text-2xl font-bold text-ink">{indicators[key]}</span>
        </Card>
      ))}
    </div>
  )
}
