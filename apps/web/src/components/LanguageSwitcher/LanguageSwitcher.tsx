import { useTranslation } from 'react-i18next'
import { LOCALE_NAMES, SUPPORTED_LOCALES, useLocale, type Locale } from '../../core/i18n'

// Código curto em vez de bandeira: bandeira é país, não idioma (es = Espanha
// ou México?), e emoji de bandeira nem renderiza no Windows. O nome completo
// vai em aria-label/title.
const SHORT_LABELS: Record<Locale, string> = { 'pt-BR': 'PT', en: 'EN', es: 'ES' }

export interface LanguageSwitcherProps {
  onChange: (locale: Locale) => void
  /** "on-primary" para barras escuras/degradê; "default" para fundo claro. */
  variant?: 'default' | 'on-primary'
  className?: string
}

const CONTAINER: Record<NonNullable<LanguageSwitcherProps['variant']>, string> = {
  default: 'border-line bg-surface text-ink-muted',
  'on-primary': 'border-white/30 bg-black/20 text-on-primary',
}

const ACTIVE: Record<NonNullable<LanguageSwitcherProps['variant']>, string> = {
  default: 'bg-primary text-white',
  'on-primary': 'bg-white/25 font-semibold text-on-primary',
}

const INACTIVE: Record<NonNullable<LanguageSwitcherProps['variant']>, string> = {
  default: 'hover:bg-bg hover:text-ink',
  'on-primary': 'hover:bg-white/10',
}

export function LanguageSwitcher({
  onChange,
  variant = 'default',
  className = '',
}: LanguageSwitcherProps) {
  const { t } = useTranslation()
  const current = useLocale()

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className={`inline-flex shrink-0 items-center overflow-hidden rounded-full border text-xs ${CONTAINER[variant]} ${className}`}
    >
      {SUPPORTED_LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          aria-label={LOCALE_NAMES[locale]}
          title={LOCALE_NAMES[locale]}
          onClick={() => locale !== current && onChange(locale)}
          className={`px-2.5 py-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
            locale === current ? ACTIVE[variant] : INACTIVE[variant]
          }`}
        >
          {SHORT_LABELS[locale]}
        </button>
      ))}
    </div>
  )
}
