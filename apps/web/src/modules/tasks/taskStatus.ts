import type { TaskStatus } from './types'

export const STATUS_ORDER: TaskStatus[] = ['a_fazer', 'fazendo', 'feito']

// Chaves do namespace tasks (textos em locales/<idioma>/tasks.json).
export const STATUS_KEYS = {
  a_fazer: 'status.a_fazer',
  fazendo: 'status.fazendo',
  feito: 'status.feito',
} as const satisfies Record<TaskStatus, string>

export function getPreviousStatus(status: TaskStatus): TaskStatus | null {
  const index = STATUS_ORDER.indexOf(status)
  return index > 0 ? STATUS_ORDER[index - 1]! : null
}

export function getNextStatus(status: TaskStatus): TaskStatus | null {
  const index = STATUS_ORDER.indexOf(status)
  return index < STATUS_ORDER.length - 1 ? STATUS_ORDER[index + 1]! : null
}
