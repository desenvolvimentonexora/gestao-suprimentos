import { useState } from 'react'
import { Button, Card } from '../../components'
import {
  getPairQuote,
  SUPPORTED_CURRENCIES,
  type Currency,
  type ExchangeRate,
} from '../../lib/currency'
import { formatIsoDateOnly } from '../../lib/formatters'
import { useTranslation } from 'react-i18next'

export interface CurrencySectionProps {
  currency: string
  rates: ExchangeRate[]
  onSave: (currency: Currency) => void
  isSaving: boolean
}

export function CurrencySection({
  currency,
  rates,
  onSave,
  isSaving,
}: CurrencySectionProps) {
  const { t } = useTranslation('admin')
  const [value, setValue] = useState<Currency>(
    (SUPPORTED_CURRENCIES as readonly string[]).includes(currency)
      ? (currency as Currency)
      : 'BRL',
  )
  const selectId = 'display-currency'
  const usd = getPairQuote('USD', 'BRL', rates)
  const eur = getPairQuote('EUR', 'BRL', rates)
  const date = rates[0]?.rate_date

  return (
    <Card>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave(value)
        }}
        className="flex flex-col gap-3"
      >
        <h2 className="text-lg font-semibold text-ink">{t('currencySection.title')}</h2>
        <p className="text-sm text-ink-muted">{t('currencySection.help')}</p>
        <label htmlFor={selectId} className="text-sm font-medium text-ink">
          {t('currencySection.label')}
        </label>
        <select
          id={selectId}
          value={value}
          onChange={(e) => setValue(e.target.value as Currency)}
          className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
        >
          {SUPPORTED_CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {t(`currencySection.${code}`)}
            </option>
          ))}
        </select>
        {usd && eur && date ? (
          <ul className="text-xs text-ink-muted">
            <li>
              {t('currencySection.rate', {
                pair: 'USD/BRL',
                rate: usd.rate.toFixed(4),
                date: formatIsoDateOnly(date),
              })}
            </li>
            <li>
              {t('currencySection.rate', {
                pair: 'EUR/BRL',
                rate: eur.rate.toFixed(4),
                date: formatIsoDateOnly(date),
              })}
            </li>
          </ul>
        ) : (
          <p className="text-xs text-amber-700">{t('currencySection.noRates')}</p>
        )}
        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving}>
            {t('currencySection.save')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
