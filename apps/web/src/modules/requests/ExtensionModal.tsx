import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button, Input, Modal } from '../../components'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { formatIsoDateOnly } from '../../lib/formatters'

const makeExtensionSchema = (t: TFunction<'requests'>) =>
  z.object({
    newNeededBy: z.string().min(1, t('extensionModal.newDateRequired')),
    reason: z.string().min(1, t('extensionModal.reasonRequired')),
  })

type FormShape = z.infer<ReturnType<typeof makeExtensionSchema>>

export interface ExtensionModalProps {
  isOpen: boolean
  onClose: () => void
  currentNeededBy: string | null
  onSubmit: (values: { newNeededBy: string; reason: string }) => void
  isSubmitting: boolean
  submitError: string | null
}

export function ExtensionModal({
  isOpen,
  onClose,
  currentNeededBy,
  onSubmit,
  isSubmitting,
  submitError,
}: ExtensionModalProps) {
  const { t } = useTranslation('requests')
  const extensionSchema = useMemo(() => makeExtensionSchema(t), [t])
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormShape>({
    resolver: zodResolver(extensionSchema),
    defaultValues: { newNeededBy: '', reason: '' },
  })

  function submit(values: FormShape) {
    onSubmit(values)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('extensionModal.pedirProrrogacao')}>
      <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
        {currentNeededBy && (
          <p className="text-sm text-ink-muted">
            {t('extensionModal.currentDelivery', {
              date: formatIsoDateOnly(currentNeededBy),
            })}
          </p>
        )}

        <Input
          type="date"
          label={t('extensionModal.novaDataProposta')}
          error={errors.newNeededBy?.message}
          {...register('newNeededBy')}
        />

        <div className="flex flex-col gap-1">
          <label htmlFor="extension-reason" className="text-sm font-medium text-ink">
            {t('extensionModal.motivo')}
          </label>
          <textarea
            id="extension-reason"
            rows={4}
            {...register('reason')}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          {errors.reason && (
            <p className="text-xs text-accent">{errors.reason.message}</p>
          )}
        </div>

        {submitError && <p className="text-sm text-accent">{submitError}</p>}

        <Button type="submit" disabled={isSubmitting}>
          {t('extensionModal.enviar')}
        </Button>
      </form>
    </Modal>
  )
}
