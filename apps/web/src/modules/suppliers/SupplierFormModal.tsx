import { useDisplayNames } from '../../core/materials'
import { useMemo, useState } from 'react'
import type { TFunction } from 'i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { Trash2 } from 'lucide-react'
import { z } from 'zod'
import { Button, Input, Modal } from '../../components'
import type { MaterialVariantRow } from './types'
import { useTranslation } from 'react-i18next'

const makeSupplierFormSchema = (t: TFunction<'suppliers'>) =>
  z.object({
    name: z.string().min(1, t('supplierFormModal.nameRequired')),
    type: z.string(),
    city: z.string(),
    status: z.enum(['active', 'inactive']),
    notes: z.string(),
    cnpjs: z.array(z.object({ value: z.string() })),
    contactName: z.string(),
    contactPhone: z.string(),
    contactEmail: z.string(),
    materialVariantIds: z.array(z.string()),
  })

export interface SupplierFormValues {
  name: string
  type: string
  city: string
  status: 'active' | 'inactive'
  notes: string
  cnpjs: string[]
  contactName: string
  contactPhone: string
  contactEmail: string
  materialVariantIds: string[]
}

type FormShape = z.infer<ReturnType<typeof makeSupplierFormSchema>>

export interface SupplierFormModalProps {
  isOpen: boolean
  onClose: () => void
  mode: 'create' | 'edit'
  initialValues?: SupplierFormValues
  allMaterialVariants: MaterialVariantRow[]
  onSubmit: (values: SupplierFormValues) => void
  isSubmitting: boolean
}

function toFormShape(values?: SupplierFormValues): FormShape {
  return {
    name: values?.name ?? '',
    type: values?.type ?? '',
    city: values?.city ?? '',
    status: values?.status ?? 'active',
    notes: values?.notes ?? '',
    cnpjs: (values?.cnpjs.length ? values.cnpjs : ['']).map((value) => ({ value })),
    contactName: values?.contactName ?? '',
    contactPhone: values?.contactPhone ?? '',
    contactEmail: values?.contactEmail ?? '',
    materialVariantIds: values?.materialVariantIds ?? [],
  }
}

function variantLabel(
  variant: MaterialVariantRow,
  displayMaterial: (name: string) => string,
  displayDescription: (text: string) => string,
) {
  return [
    displayMaterial(variant.materialName),
    variant.code,
    variant.description ? displayDescription(variant.description) : variant.description,
  ]
    .filter(Boolean)
    .join(' — ')
}

export function SupplierFormModal({
  isOpen,
  onClose,
  mode,
  initialValues,
  allMaterialVariants,
  onSubmit,
  isSubmitting,
}: SupplierFormModalProps) {
  const { t } = useTranslation('suppliers')
  const displayName = useDisplayNames()
  const supplierFormSchema = useMemo(() => makeSupplierFormSchema(t), [t])
  const [materialSearch, setMaterialSearch] = useState('')

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormShape>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: toFormShape(initialValues),
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'cnpjs' })

  function submit(values: FormShape) {
    onSubmit({
      ...values,
      cnpjs: values.cnpjs.map((cnpj) => cnpj.value).filter(Boolean),
    })
  }

  const normalizedMaterialSearch = materialSearch.trim().toLowerCase()
  const visibleVariants = allMaterialVariants.filter(
    (variant) =>
      variant.code?.toLowerCase().includes(normalizedMaterialSearch) ||
      variant.description?.toLowerCase().includes(normalizedMaterialSearch),
  )

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        mode === 'create'
          ? t('supplierFormModal.newSupplier')
          : t('supplierFormModal.editSupplier')
      }
    >
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-3">
        <Input
          label={t('supplierFormModal.nome')}
          error={errors.name?.message}
          {...register('name')}
        />
        <Input label={t('supplierFormModal.tipo')} {...register('type')} />
        <Input label={t('supplierFormModal.cidade')} {...register('city')} />

        <div className="flex flex-col gap-1">
          <label htmlFor="supplier-status" className="text-sm font-medium text-ink">
            {t('supplierFormModal.status')}
          </label>
          <select
            id="supplier-status"
            {...register('status')}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="active">{t('supplierFormModal.ativo')}</option>
            <option value="inactive">{t('supplierFormModal.inativo')}</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink">
            {t('supplierFormModal.cnpj')}
          </span>
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                aria-label={`CNPJ ${index + 1}`}
                {...register(`cnpjs.${index}.value` as const)}
                className="flex-1 rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
              />
              {fields.length > 1 && (
                <button
                  type="button"
                  aria-label={t('supplierFormModal.removeCnpj', { n: index + 1 })}
                  onClick={() => remove(index)}
                  className="text-ink-muted hover:text-accent"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => append({ value: '' })}>
            {t('supplierFormModal.adicionarCnpj')}
          </Button>
        </div>

        <label htmlFor="supplier-notes" className="text-sm font-medium text-ink">
          {t('supplierFormModal.observacoesInternas')}
        </label>
        <textarea
          id="supplier-notes"
          {...register('notes')}
          className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
        />

        <div className="border-t border-line pt-3">
          <p className="text-sm font-medium text-ink">
            {t('supplierFormModal.contatoPrincipal')}
          </p>
          <Input
            label={t('supplierFormModal.nomeDoContato')}
            {...register('contactName')}
          />
          <Input label={t('supplierFormModal.telefone')} {...register('contactPhone')} />
          <Input
            label={t('supplierFormModal.eMail')}
            type="email"
            {...register('contactEmail')}
          />
        </div>

        <div className="border-t border-line pt-3">
          <p className="text-sm font-medium text-ink">
            {t('supplierFormModal.materiaisFornecidos')}
          </p>
          <input
            type="search"
            placeholder={t('supplierFormModal.buscarPorCodigoOuDescricao')}
            value={materialSearch}
            onChange={(e) => setMaterialSearch(e.target.value)}
            className="mt-1 w-full rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <Controller
            control={control}
            name="materialVariantIds"
            render={({ field }) => (
              <div className="mt-2 flex max-h-40 flex-col gap-1 overflow-y-auto">
                {visibleVariants.map((variant) => (
                  <label
                    key={variant.id}
                    className="flex items-center gap-2 text-sm text-ink"
                  >
                    <input
                      type="checkbox"
                      checked={field.value.includes(variant.id)}
                      onChange={(e) => {
                        field.onChange(
                          e.target.checked
                            ? [...field.value, variant.id]
                            : field.value.filter((id) => id !== variant.id),
                        )
                      }}
                    />
                    {variantLabel(variant, displayName.material, displayName.description)}
                  </label>
                ))}
              </div>
            )}
          />
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {mode === 'create'
            ? t('supplierFormModal.createSupplier')
            : t('supplierFormModal.saveChanges')}
        </Button>
      </form>
    </Modal>
  )
}
