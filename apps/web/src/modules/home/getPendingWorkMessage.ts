import { i18n } from '../../core/i18n'

export interface PendingWorkSummary {
  dueTodayCount: number
}

export interface PendingWorkSegment {
  text: string
  href: string
}

export function getPendingWorkMessage(
  summary: PendingWorkSummary,
): PendingWorkSegment[] | null {
  if (summary.dueTodayCount === 0) return null

  return [
    {
      text: i18n.t('pendingWork.dueToday', { ns: 'home', count: summary.dueTodayCount }),
      href: '/suprimentos/disparo-solicitacoes',
    },
  ]
}
