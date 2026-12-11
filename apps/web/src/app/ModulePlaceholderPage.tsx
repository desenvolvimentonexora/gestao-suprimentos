import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export interface ModulePlaceholderPageProps {
  label: string
  backTo?: string
  backLabel?: string
}

export function ModulePlaceholderPage({
  label,
  backTo = '/',
  backLabel,
}: ModulePlaceholderPageProps) {
  const { t } = useTranslation()
  return (
    <div className="p-6">
      <Link to={backTo} className="text-sm text-ink-muted hover:text-ink">
        ← {backLabel ?? t('nav.sectors')}
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-ink">{label}</h1>
      <p className="mt-2 text-ink-muted">{t('placeholder.underConstruction')}</p>
    </div>
  )
}
