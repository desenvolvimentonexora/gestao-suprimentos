import { useState } from 'react'
import { Button, Card } from '../../components'
import { LOCALE_NAMES, SUPPORTED_LOCALES, type Locale } from '../../core/i18n'
import { useTranslation } from 'react-i18next'

export interface DefaultLanguageSectionProps {
  defaultLocale: Locale
  onSave: (locale: Locale) => void
  isSaving: boolean
}

export function DefaultLanguageSection({
  defaultLocale,
  onSave,
  isSaving,
}: DefaultLanguageSectionProps) {
  const { t } = useTranslation('admin')
  const [value, setValue] = useState<Locale>(defaultLocale)
  const selectId = 'default-locale'

  return (
    <Card>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave(value)
        }}
        className="flex flex-col gap-3"
      >
        <h2 className="text-lg font-semibold text-ink">
          {t('defaultLanguageSection.title')}
        </h2>
        <p className="text-sm text-ink-muted">{t('defaultLanguageSection.help')}</p>
        <label htmlFor={selectId} className="text-sm font-medium text-ink">
          {t('defaultLanguageSection.label')}
        </label>
        <select
          id={selectId}
          value={value}
          onChange={(e) => setValue(e.target.value as Locale)}
          className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
        >
          {SUPPORTED_LOCALES.map((locale) => (
            <option key={locale} value={locale}>
              {LOCALE_NAMES[locale]}
            </option>
          ))}
        </select>
        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving}>
            {t('defaultLanguageSection.save')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
