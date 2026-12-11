export type ModuleStatus = 'disponivel' | 'beta' | 'em-breve'

import { useTranslation } from 'react-i18next'

export interface StatusBadgeProps {
  status: ModuleStatus
}

const STATUS_CONFIG = {
  disponivel: {
    labelKey: 'status.available',
    className: 'bg-badge-available text-on-primary',
  },
  beta: { labelKey: 'status.beta', className: 'bg-badge-beta text-on-primary' },
  'em-breve': { labelKey: 'status.soon', className: 'bg-badge-soon text-ink' },
} as const satisfies Record<ModuleStatus, { labelKey: string; className: string }>

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useTranslation()
  const { labelKey, className } = STATUS_CONFIG[status]

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${className}`}
    >
      {t(labelKey)}
    </span>
  )
}
