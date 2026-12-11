import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, CircleUserRound } from 'lucide-react'
import {
  LOCALE_NAMES,
  SUPPORTED_LOCALES,
  useLocale,
  useTranslation,
  type Locale,
} from '../../core/i18n'

export interface UserMenuProps {
  userName: string
  onSignOut: () => void
  triggerClassName?: string
  /** Se informado, o menu mostra o seletor de idioma. */
  onLocaleChange?: (locale: Locale) => void
  children?: (closeMenu: () => void) => ReactNode
}

const DEFAULT_TRIGGER_CLASSNAME =
  'flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-on-primary hover:bg-white/20'

export function UserMenu({
  userName,
  onSignOut,
  triggerClassName = DEFAULT_TRIGGER_CLASSNAME,
  onLocaleChange,
  children,
}: UserMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const { t } = useTranslation()
  const locale = useLocale()

  useEffect(() => {
    if (!menuOpen) return
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={t('userMenu.label', { name: userName })}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        className={triggerClassName}
      >
        <CircleUserRound size={20} aria-hidden="true" />
      </button>
      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 min-w-[160px] rounded border border-line bg-surface py-1 shadow-sm"
        >
          <div className="border-b border-line px-3 py-2 text-sm font-medium text-ink">
            {userName}
          </div>
          {children?.(() => setMenuOpen(false))}
          {onLocaleChange && (
            <div
              role="group"
              aria-label={t('language.label')}
              className="border-t border-line py-1"
            >
              <div className="px-3 pt-1 text-xs uppercase tracking-wide text-ink-muted">
                {t('language.label')}
              </div>
              {SUPPORTED_LOCALES.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="menuitemradio"
                  aria-checked={option === locale}
                  lang={option}
                  onClick={() => {
                    setMenuOpen(false)
                    onLocaleChange(option)
                  }}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-bg"
                >
                  {LOCALE_NAMES[option]}
                  {option === locale && <Check size={14} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false)
              onSignOut()
            }}
            className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-bg"
          >
            {t('actions.signOut')}
          </button>
        </div>
      )}
    </div>
  )
}
