import { Card } from '../../components'
import { getModuleToggleList } from './getModuleToggleList'
import { useTranslation } from 'react-i18next'

export interface ModulesSectionProps {
  activeModuleIds: string[]
  onToggle: (moduleId: string, active: boolean) => void
  isSaving: boolean
}

export function ModulesSection({
  activeModuleIds,
  onToggle,
  isSaving,
}: ModulesSectionProps) {
  const { t } = useTranslation('admin')
  const modules = getModuleToggleList(activeModuleIds)

  return (
    <Card className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold text-ink">
        {t('modulesSection.modulosAtivos')}
      </h2>
      <p className="text-sm text-ink-muted">
        {t('modulesSection.escolhaQuaisFerramentasDeSuprimentos')}
      </p>
      <div className="mt-3 flex flex-col divide-y divide-line">
        {modules.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 py-2">
            <div>
              <p className="text-sm text-ink">{item.label}</p>
              {!item.implemented && (
                <p className="text-xs text-ink-muted">
                  {t('modulesSection.aindaNaoImplementado')}
                </p>
              )}
            </div>
            <input
              type="checkbox"
              aria-label={item.label}
              checked={item.active}
              disabled={!item.implemented || isSaving}
              onChange={(e) => onToggle(item.id, e.target.checked)}
              className="h-4 w-4 accent-primary disabled:opacity-40"
            />
          </div>
        ))}
      </div>
    </Card>
  )
}
