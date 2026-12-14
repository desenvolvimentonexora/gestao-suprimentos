import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getPairQuote, type ExchangeRate } from '../../lib/currency'
import { getActiveLocale } from '../../lib/formatters'

export interface CurrencyTickerProps {
  rates: ExchangeRate[]
  className?: string
}

const PAIRS = [
  { id: 'usdBrl', base: 'USD', quote: 'BRL' },
  { id: 'eurBrl', base: 'EUR', quote: 'BRL' },
  { id: 'eurUsd', base: 'EUR', quote: 'USD' },
] as const

// Faixa de cotações rolando, com botão de pausa (movimento contínuo precisa poder parar).
export function CurrencyTicker({ rates, className = '' }: CurrencyTickerProps) {
  const { t } = useTranslation('common')
  const [paused, setPaused] = useState(false)
  const locale = getActiveLocale()

  const items = PAIRS.map((pair) => ({
    pair,
    quote: getPairQuote(pair.base, pair.quote, rates),
  })).filter((item) => item.quote !== null)
  if (items.length === 0) return null

  const number = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  })
  const percent = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })

  const content = items.map(({ pair, quote }) => {
    const change = quote!.changePercent
    return (
      <span
        key={pair.id}
        className="mx-6 inline-flex items-baseline gap-2 whitespace-nowrap text-sm"
      >
        <span className="font-semibold">{t(`ticker.${pair.id}`)}</span>
        <span>{number.format(quote!.rate)}</span>
        {change != null && (
          <span
            className={
              change < 0
                ? 'text-status-atrasado'
                : change > 0
                  ? 'text-status-no-prazo'
                  : ''
            }
          >
            <span aria-hidden="true">{change < 0 ? '▼' : change > 0 ? '▲' : ''}</span>{' '}
            {percent.format(change)}%
          </span>
        )}
      </span>
    )
  })

  return (
    <div
      className={`flex items-center bg-primary-dark text-on-primary ${className}`}
      role="region"
      aria-label={t('ticker.label')}
    >
      <button
        type="button"
        onClick={() => setPaused((current) => !current)}
        aria-label={paused ? t('ticker.play') : t('ticker.pause')}
        className="shrink-0 border-r border-on-primary/30 px-3 py-2 hover:bg-on-primary/10"
      >
        {paused ? (
          <Play size={14} aria-hidden="true" />
        ) : (
          <Pause size={14} aria-hidden="true" />
        )}
      </button>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          className="ticker-track flex w-max py-2"
          style={{ animationPlayState: paused ? 'paused' : 'running' }}
        >
          {[0, 1].map((half) => (
            <div
              key={half}
              className="flex"
              aria-hidden={half === 1 ? 'true' : undefined}
            >
              {[0, 1, 2, 3].map((copy) => (
                <div key={copy} className="flex">
                  {content}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
