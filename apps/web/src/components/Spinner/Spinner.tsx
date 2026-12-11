import { useTranslation } from 'react-i18next'

export function Spinner() {
  const { t } = useTranslation()
  return (
    <span
      role="status"
      aria-label={t('spinner.loading')}
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-line border-t-primary motion-reduce:animate-none"
    />
  )
}
