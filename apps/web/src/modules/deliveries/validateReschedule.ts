import { i18n } from '../../core/i18n'

export interface RescheduleFormValues {
  newDate: string
  reason: string
}

export function validateReschedule(
  values: RescheduleFormValues,
  currentDate: string,
): string | null {
  if (!values.newDate) return i18n.t('validation.newDateRequired', { ns: 'deliveries' })
  if (values.newDate === currentDate)
    return i18n.t('validation.newDateDifferent', { ns: 'deliveries' })
  return null
}
