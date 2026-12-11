import { useState } from 'react'
import { Paperclip, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher, ModuleCard, ModuleGrid, UserMenu } from '../../components'
import { useChangeLocale } from '../../core/i18n/useChangeLocale'
import { useSettings, useVocabulary } from '../../core/config'
import { TaskBoardContainer } from '../tasks/TaskBoardContainer'
import { getGreeting } from '../home/getGreeting'
import { suprimentosRegistry } from '../registry'
import { filterActiveModules } from './filterActiveModules'

export interface SuprimentosPageProps {
  fullName: string
  onSignOut: () => void
  tenantId?: string
  userId?: string
  isAdmin?: boolean
  now?: Date
}

export function SuprimentosPage({
  fullName,
  onSignOut,
  tenantId,
  userId = '',
  isAdmin = false,
  now = new Date(),
}: SuprimentosPageProps) {
  const changeLocale = useChangeLocale()
  const { t } = useTranslation()
  const { t: tRegistry } = useTranslation('registry')
  const { t: tPage } = useTranslation('suprimentos')
  const settingsQuery = useSettings(tenantId)
  const [taskBoardOpen, setTaskBoardOpen] = useState(false)
  const requestLabel = useVocabulary(settingsQuery.data?.vocabulary).request
  const visibleModules = settingsQuery.data
    ? filterActiveModules(suprimentosRegistry, settingsQuery.data.modules)
    : suprimentosRegistry
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-dark to-primary px-6 py-8">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <div className="relative w-full sm:w-64">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-primary/70"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder={tPage('searchRequest', { label: requestLabel })}
            aria-label={tPage('searchRequest', { label: requestLabel })}
            className="w-full rounded-full border border-white/20 bg-white/10 py-2 pl-9 pr-4 text-sm text-on-primary placeholder:text-on-primary/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          />
        </div>

        <h1 className="order-first text-xl font-semibold text-on-primary sm:order-none">
          {getGreeting(fullName, now)}
        </h1>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitcher
            variant="on-primary"
            onChange={(next) => changeLocale.mutate(next)}
          />
          <button
            type="button"
            aria-label={t('nav.openSupport')}
            onClick={() => setTaskBoardOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-sm text-on-primary transition duration-DEFAULT hover:bg-black/30"
          >
            <Paperclip size={16} aria-hidden="true" />
            {t('nav.support')}
          </button>
          <Link
            to="/"
            className="rounded-full border border-white/30 bg-black/20 px-4 py-2 text-sm text-on-primary transition duration-DEFAULT hover:bg-black/30"
          >
            {t('nav.backToSectors')}
          </Link>
          <UserMenu
            userName={fullName}
            onSignOut={onSignOut}
            triggerClassName="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/20 text-on-primary hover:bg-black/30"
          >
            {(closeMenu) =>
              isAdmin && (
                <Link
                  to="/admin"
                  role="menuitem"
                  onClick={closeMenu}
                  className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-bg"
                >
                  {t('nav.admin')}
                </Link>
              )
            }
          </UserMenu>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[960px]">
        <ModuleGrid>
          {visibleModules.map((item) => (
            <ModuleCard
              key={item.id}
              icon={item.icon}
              status={item.status}
              route={item.route}
              label={tRegistry(`${item.id}.label`)}
              description={tRegistry(`${item.id}.description`)}
            />
          ))}
        </ModuleGrid>
      </div>

      <div className="mt-10 flex justify-center">
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-full border border-white/30 bg-black/20 px-4 py-2 text-sm text-on-primary transition duration-DEFAULT hover:bg-black/30"
        >
          {t('nav.signOutAccount')}
        </button>
      </div>

      <TaskBoardContainer
        isOpen={taskBoardOpen}
        onClose={() => setTaskBoardOpen(false)}
        tenantId={tenantId ?? ''}
        userId={userId}
      />
    </div>
  )
}
