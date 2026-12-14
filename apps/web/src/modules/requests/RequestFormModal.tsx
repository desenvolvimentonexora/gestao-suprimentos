import { useDisplayNames } from '../../core/materials'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import type { TFunction } from 'i18next'
import { Trash2 } from 'lucide-react'
import { z } from 'zod'
import { Button, Input, Modal } from '../../components'
import { groupMaterialOptionsByName } from './groupMaterialOptionsByName'
import type { MaterialOption, RequestFormValues, UnitOption } from './types'
import { useTranslation } from 'react-i18next'

const makeRequestFormSchema = (t: TFunction<'requests'>) => {
  const itemSchema = z.object({
    materialId: z.string().min(1, t('requestFormModal.selectMaterial')),
    quantity: z.coerce.number().positive(t('requestFormModal.invalidQuantity')),
    unitOfMeasure: z.string(),
  })
  return z.object({
    unitId: z.string().min(1, t('requestFormModal.selectUnit')),
    neededBy: z.string(),
    externalRef: z.string(),
    items: z.array(itemSchema).min(1, t('requestFormModal.addItem')),
  })
}

type FormShape = z.infer<ReturnType<typeof makeRequestFormSchema>>

export interface RequestFormModalProps {
  isOpen: boolean
  onClose: () => void
  mode: 'create' | 'edit'
  initialValues?: RequestFormValues
  units: UnitOption[]
  materials: MaterialOption[]
  onSubmit: (values: RequestFormValues) => void
  isSubmitting: boolean
  /** Vocabulário do cliente para esta entidade (settings.vocabulary.unit) — "Unidade" se não vier. */
  unitLabel?: string
}

function toFormShape(values?: RequestFormValues): FormShape {
  return {
    unitId: values?.unitId ?? '',
    neededBy: values?.neededBy ?? '',
    externalRef: values?.externalRef ?? '',
    items: values?.items.length
      ? values.items
      : [{ materialId: '', quantity: 0, unitOfMeasure: '' }],
  }
}

export function RequestFormModal({
  isOpen,
  onClose,
  mode,
  initialValues,
  units,
  materials,
  onSubmit,
  isSubmitting,
  unitLabel,
}: RequestFormModalProps) {
  const { t } = useTranslation('requests')
  const displayName = useDisplayNames()
  const requestFormSchema = useMemo(() => makeRequestFormSchema(t), [t])
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormShape>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: toFormShape(initialValues),
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })

  function submit(values: FormShape) {
    onSubmit(values)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        mode === 'create'
          ? t('requestFormModal.newRequest')
          : t('requestFormModal.editRequest')
      }
    >
      <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="request-unit" className="text-sm font-medium text-ink">
            {unitLabel ?? t('requestFormModal.unit')}
          </label>
          <select
            id="request-unit"
            {...register('unitId')}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">{t('requestFormModal.selecione')}</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
          {errors.unitId && (
            <p className="text-xs text-accent">{errors.unitId.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('requestFormModal.prazo')}
            type="date"
            {...register('neededBy')}
          />
          <Input label={t('requestFormModal.nExterno')} {...register('externalRef')} />
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-3">
          <span className="text-sm font-medium text-ink">
            {t('requestFormModal.itens')}
          </span>
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-2">
              <div className="flex flex-1 flex-col gap-1">
                <label
                  htmlFor={`item-material-${index}`}
                  className="text-xs text-ink-muted"
                >
                  {t('requestFormModal.material')}
                </label>
                <select
                  id={`item-material-${index}`}
                  {...register(`items.${index}.materialId` as const)}
                  className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
                >
                  <option value="">{t('requestFormModal.selecione')}</option>
                  {groupMaterialOptionsByName(materials).map((group) => (
                    <optgroup
                      key={group.materialName}
                      label={displayName.material(group.materialName)}
                    >
                      {group.options.map((material) => {
                        // material é, na prática, um insumo (material_variants)
                        // — o grupo acima (nome do material) é só a
                        // categoria/família, compartilhada por várias
                        // variantes com códigos diferentes. Mostrar a
                        // descrição da variante (o insumo específico) evita
                        // opções quase idênticas, diferindo só pelo código.
                        const label = material.description
                          ? displayName.description(material.description)
                          : displayName.material(material.materialName)
                        return (
                          <option key={material.id} value={material.id}>
                            {material.code ? `${material.code} · ${label}` : label}
                          </option>
                        )
                      })}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className="flex w-24 flex-col gap-1">
                <label
                  htmlFor={`item-quantity-${index}`}
                  className="text-xs text-ink-muted"
                >
                  {t('requestFormModal.quantidade')}
                </label>
                <input
                  id={`item-quantity-${index}`}
                  type="number"
                  step="any"
                  {...register(`items.${index}.quantity` as const)}
                  className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
                />
              </div>
              <div className="flex w-24 flex-col gap-1">
                <label htmlFor={`item-unit-${index}`} className="text-xs text-ink-muted">
                  {t('requestFormModal.unidadeDeMedida')}
                </label>
                <input
                  id={`item-unit-${index}`}
                  {...register(`items.${index}.unitOfMeasure` as const)}
                  className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
                />
              </div>
              {fields.length > 1 && (
                <button
                  type="button"
                  aria-label={t('requestFormModal.removeItem', { n: index + 1 })}
                  onClick={() => remove(index)}
                  className="mb-2 text-ink-muted hover:text-accent"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          {errors.items?.message && (
            <p className="text-xs text-accent">{errors.items.message}</p>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => append({ materialId: '', quantity: 0, unitOfMeasure: '' })}
          >
            {t('requestFormModal.adicionarItem')}
          </Button>
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {mode === 'create'
            ? t('requestFormModal.createRequest')
            : t('requestFormModal.saveChanges')}
        </Button>
      </form>
    </Modal>
  )
}
