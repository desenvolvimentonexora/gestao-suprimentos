import { useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Button } from '../../components'
import { formatDateTime } from '../../lib/formatters'
import { useLocale } from '../../core/i18n'
import { getNextStatus, getPreviousStatus } from './taskStatus'
import { TaskCardAttachmentsSection } from './TaskCardAttachmentsSection'
import type { TaskCard, TaskCardEventType, TaskCardFormValues } from './types'
import { useTranslation } from 'react-i18next'

const EVENT_KEYS = {
  moved_em_andamento: 'taskCardItem.event_moved_em_andamento',
  moved_concluido: 'taskCardItem.event_moved_concluido',
  validated: 'taskCardItem.event_validated',
} as const satisfies Record<TaskCardEventType, string>

export interface TaskCardItemProps {
  card: TaskCard
  tenantId: string
  userId: string
  onMove: (cardId: string, status: 'a_fazer' | 'fazendo' | 'feito') => void
  onEdit: (cardId: string, values: TaskCardFormValues) => void
  onDelete: (cardId: string) => void
  onValidate: (cardId: string) => void
}

export function TaskCardItem({
  card,
  tenantId,
  userId,
  onMove,
  onEdit,
  onDelete,
  onValidate,
}: TaskCardItemProps) {
  const { t } = useTranslation('tasks')
  const locale = useLocale()
  const [isEditing, setIsEditing] = useState(false)
  const [showAttachments, setShowAttachments] = useState(false)
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description ?? '')

  const isValidated = card.lastMovedEventType === 'validated'
  const previousStatus = isValidated ? null : getPreviousStatus(card.status)
  const nextStatus = isValidated ? null : getNextStatus(card.status)

  function startEditing() {
    setTitle(card.title)
    setDescription(card.description ?? '')
    setIsEditing(true)
  }

  function handleSave() {
    if (!title.trim()) return
    onEdit(card.id, { title: title.trim(), description })
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="flex flex-col gap-2 rounded border border-line bg-surface p-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label={t('taskCardItem.tituloDoCard')}
          className="rounded border border-line bg-bg px-2 py-1 text-sm text-ink"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-label={t('taskCardItem.descricaoDoCard')}
          rows={2}
          className="rounded border border-line bg-bg px-2 py-1 text-sm text-ink"
        />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleSave}>
            {t('taskCardItem.salvar')}
          </Button>
          <Button variant="ghost" onClick={() => setIsEditing(false)}>
            {t('taskCardItem.cancelar')}
          </Button>
        </div>
        <div className="border-t border-line pt-2">
          <TaskCardAttachmentsSection
            taskCardId={card.id}
            tenantId={tenantId}
            userId={userId}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 rounded border border-line bg-surface p-3">
      <p className="text-sm font-medium text-ink">{card.title}</p>
      {card.description && <p className="text-sm text-ink-muted">{card.description}</p>}
      <p className="text-xs text-ink-muted">
        {card.createdByName
          ? t('taskCardItem.createdByOn', {
              name: card.createdByName,
              date: formatDateTime(new Date(card.createdAt), locale),
            })
          : t('taskCardItem.createdOn', {
              date: formatDateTime(new Date(card.createdAt), locale),
            })}
      </p>
      {card.lastMovedEventType && card.lastMovedAt && (
        <p className="text-xs text-ink-muted">
          {t(EVENT_KEYS[card.lastMovedEventType], {
            name: card.lastMovedByName ?? t('taskCardItem.anyone'),
            date: formatDateTime(new Date(card.lastMovedAt), locale),
          })}
        </p>
      )}
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          <button
            type="button"
            aria-label={t('taskCardItem.moverParaAColunaAnterior')}
            disabled={!previousStatus}
            onClick={() => previousStatus && onMove(card.id, previousStatus)}
            className="rounded p-1 text-ink-muted hover:bg-bg hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('taskCardItem.moverParaAProximaColuna')}
            disabled={!nextStatus}
            onClick={() => nextStatus && onMove(card.id, nextStatus)}
            className="rounded p-1 text-ink-muted hover:bg-bg hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label={t('taskCardItem.attachmentsOf', { title: card.title })}
            onClick={() => setShowAttachments((current) => !current)}
            className={`rounded p-1 hover:bg-bg ${
              showAttachments ? 'text-primary' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Paperclip size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('taskCardItem.editTitle', { title: card.title })}
            onClick={startEditing}
            className="rounded p-1 text-amber-600 hover:bg-bg hover:text-amber-700"
          >
            <Pencil size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('taskCardItem.deleteTitle', { title: card.title })}
            onClick={() => onDelete(card.id)}
            className="rounded p-1 text-ink-muted hover:bg-bg hover:text-red-600"
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
      {card.status === 'feito' && card.lastMovedEventType !== 'validated' && (
        <Button variant="success" className="w-full" onClick={() => onValidate(card.id)}>
          <CheckCircle2 size={14} className="mr-1 inline" aria-hidden="true" />
          {t('taskCardItem.validar')}
        </Button>
      )}
      {showAttachments && (
        <div className="border-t border-line pt-2">
          <TaskCardAttachmentsSection
            taskCardId={card.id}
            tenantId={tenantId}
            userId={userId}
          />
        </div>
      )}
    </div>
  )
}
