import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components'
import { useSettings } from '../../core/config'
import { useExchangeRates } from '../../core/currency'
import { CurrencySection } from './CurrencySection'
import { DefaultLanguageSection } from './DefaultLanguageSection'
import { IdentitySection } from './IdentitySection'
import { InviteUserModal } from './InviteUserModal'
import { ModulesSection } from './ModulesSection'
import {
  useAdminUsers,
  useInviteUser,
  useRoles,
  useSetUserActive,
  useUpdateSettings,
  useUpdateUserRole,
  useUploadLogo,
} from './queries'
import { UsersSection } from './UsersSection'
import { VocabularySection } from './VocabularySection'
import { useTranslation } from 'react-i18next'

export interface AdminPageProps {
  tenantId: string
}

type Tab = 'identidade' | 'vocabulario' | 'usuarios' | 'modulos'

const TABS = [
  { id: 'identidade', labelKey: 'tabs.identity' },
  { id: 'vocabulario', labelKey: 'tabs.vocabulary' },
  { id: 'usuarios', labelKey: 'tabs.users' },
  { id: 'modulos', labelKey: 'tabs.modules' },
] as const satisfies { id: Tab; labelKey: string }[]

export function AdminPage({ tenantId }: AdminPageProps) {
  const { t } = useTranslation('admin')
  const [tab, setTab] = useState<Tab>('identidade')
  const [inviteOpen, setInviteOpen] = useState(false)

  const settingsQuery = useSettings(tenantId)
  const ratesQuery = useExchangeRates()
  const rolesQuery = useRoles()
  const usersQuery = useAdminUsers()

  const updateSettings = useUpdateSettings(tenantId)
  const uploadLogo = useUploadLogo(tenantId)
  const inviteUser = useInviteUser()
  const updateUserRole = useUpdateUserRole()
  const setUserActive = useSetUserActive()

  const settings = settingsQuery.data
  const roles = rolesQuery.data ?? []

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-gradient-to-b from-primary-dark to-primary px-6 py-8">
        <div className="mx-auto max-w-5xl">
          <Link to="/" className="text-sm text-on-primary hover:underline">
            {t('adminPage.inicio')}
          </Link>
          <h1 className="mt-4 text-2xl font-semibold text-on-primary">
            {t('adminPage.administracao')}
          </h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {TABS.map((item) => (
              <Button
                key={item.id}
                variant={tab === item.id ? 'primary' : 'on-primary'}
                onClick={() => setTab(item.id)}
              >
                {t(item.labelKey)}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {!settings ? (
          <p className="text-sm text-ink-muted">{t('adminPage.carregando')}</p>
        ) : (
          <>
            {tab === 'identidade' && (
              <IdentitySection
                brand={{
                  name: settings.brand.name ?? '',
                  subtitle: settings.brand.subtitle ?? '',
                  tagline: settings.brand.tagline ?? '',
                  logoUrl: settings.brand.logoUrl ?? '',
                }}
                theme={{
                  primary: settings.theme.primary ?? '#3A7769',
                  primaryDark: settings.theme.primaryDark ?? '#0E0E0E',
                  accent: settings.theme.accent ?? '#B45309',
                }}
                onSave={({ brand, theme }) => updateSettings.mutate({ brand, theme })}
                onUploadLogo={(file) => uploadLogo.mutateAsync(file)}
                isSaving={updateSettings.isPending}
              />
            )}

            {tab === 'vocabulario' && (
              <>
                <CurrencySection
                  currency={settings.currency}
                  rates={ratesQuery.data ?? []}
                  onSave={(currency) => updateSettings.mutate({ currency })}
                  isSaving={updateSettings.isPending}
                />
                <div className="mt-4" />
                <DefaultLanguageSection
                  defaultLocale={settings.default_locale}
                  onSave={(locale) => updateSettings.mutate({ default_locale: locale })}
                  isSaving={updateSettings.isPending}
                />
                <div className="mt-4" />
                <VocabularySection
                  vocabulary={settings.vocabulary}
                  onSave={(vocabulary) => updateSettings.mutate({ vocabulary })}
                  isSaving={updateSettings.isPending}
                />
              </>
            )}

            {tab === 'usuarios' && (
              <>
                <UsersSection
                  users={usersQuery.data ?? []}
                  roles={roles}
                  onOpenInvite={() => setInviteOpen(true)}
                  onChangeRole={(userId, roleId) =>
                    updateUserRole.mutate({ userId, roleId })
                  }
                  onToggleActive={(userId, isActive) =>
                    setUserActive.mutate({ userId, isActive })
                  }
                  isSaving={updateUserRole.isPending || setUserActive.isPending}
                />
                <InviteUserModal
                  isOpen={inviteOpen}
                  onClose={() => setInviteOpen(false)}
                  roles={roles}
                  onInvite={(values) =>
                    inviteUser.mutate(values, { onSuccess: () => setInviteOpen(false) })
                  }
                  isSubmitting={inviteUser.isPending}
                />
              </>
            )}

            {tab === 'modulos' && (
              <ModulesSection
                activeModuleIds={settings.modules}
                onToggle={(moduleId, active) => {
                  const next = active
                    ? [...settings.modules, moduleId]
                    : settings.modules.filter((id) => id !== moduleId)
                  updateSettings.mutate({ modules: next })
                }}
                isSaving={updateSettings.isPending}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
