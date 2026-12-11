import { i18n } from '../../core/i18n'

export interface DeadlineBadge {
  label: string
  tone: 'restante' | 'atrasada'
}

export function getDeadlineBadge(
  neededBy: string | null,
  today: Date,
): DeadlineBadge | null {
  if (!neededBy) return null

  const todayDateOnly = today.toISOString().slice(0, 10)
  const diffDays = Math.round(
    (new Date(`${neededBy}T00:00:00`).getTime() -
      new Date(`${todayDateOnly}T00:00:00`).getTime()) /
      (1000 * 60 * 60 * 24),
  )

  if (diffDays < 0)
    return {
      label: i18n.t('deadline.late', { ns: 'quotations', days: Math.abs(diffDays) }),
      tone: 'atrasada',
    }
  return {
    label: i18n.t('deadline.remaining', { ns: 'quotations', days: diffDays }),
    tone: 'restante',
  }
}
