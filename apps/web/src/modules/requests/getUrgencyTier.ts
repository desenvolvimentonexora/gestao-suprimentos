import { i18n } from '../../core/i18n'

export type UrgencyTier = 'urgente' | 'atencao' | 'tranquila' | 'ag_aprovacao'

export interface UrgencyBadge {
  tier: UrgencyTier
  label: string
}

export function getUrgencyTier(neededBy: string | null, today: Date): UrgencyBadge {
  if (!neededBy)
    return {
      tier: 'ag_aprovacao',
      label: i18n.t('urgency.awaitingApproval', { ns: 'requests' }),
    }

  const todayDateOnly = today.toISOString().slice(0, 10)
  const diffDays = Math.round(
    (new Date(`${neededBy}T00:00:00`).getTime() -
      new Date(`${todayDateOnly}T00:00:00`).getTime()) /
      (1000 * 60 * 60 * 24),
  )

  if (diffDays <= 3)
    return {
      tier: 'urgente',
      label: i18n.t('urgency.days', { ns: 'requests', days: diffDays }),
    }
  if (diffDays <= 7)
    return {
      tier: 'atencao',
      label: i18n.t('urgency.days', { ns: 'requests', days: diffDays }),
    }
  return {
    tier: 'tranquila',
    label: i18n.t('urgency.days', { ns: 'requests', days: diffDays }),
  }
}
