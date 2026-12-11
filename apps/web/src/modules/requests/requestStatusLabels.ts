import type { RequestStatus } from './types'

// Chaves do namespace requests (locales/<idioma>/requests.json).
export const STATUS_KEYS = {
  draft: 'status.draft',
  open: 'status.open',
  negotiating: 'status.negotiating',
  quoted: 'status.quoted',
  cancelled: 'status.cancelled',
  pending_review: 'status.pending_review',
  clarification_requested: 'status.clarification_requested',
  extension_requested: 'status.extension_requested',
  released_to_dispatch: 'status.released_to_dispatch',
} as const satisfies Record<RequestStatus, string>
