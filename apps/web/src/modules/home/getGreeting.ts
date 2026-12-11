import { i18n } from '../../core/i18n'

export function getGreeting(fullName: string, now: Date = new Date()): string {
  const firstName = fullName.trim().split(/\s+/)[0]
  const hour = now.getHours()

  const period =
    hour < 12 ? 'greeting.morning' : hour < 18 ? 'greeting.afternoon' : 'greeting.evening'

  return i18n.t(period, { ns: 'home', name: firstName })
}
