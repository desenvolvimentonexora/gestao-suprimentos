import { useMemo } from 'react'
import type { TFunction } from 'i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../components'
import type { OrderImportColumnMapping } from './types'
import { useTranslation } from 'react-i18next'

// Material é só uma categoria interna do sistema (agrupa insumos) — alguns
// exports de ERP não têm essa coluna, só código do insumo e descrição. Por
// isso material e código não são cada um obrigatório sozinho, mas pelo menos
// um dos dois precisa estar mapeado (é o que identifica o insumo).
const makeMappingSchema = (t: TFunction<'comparisons'>) =>
  z
    .object({
      externalRef: z.string(),
      orderNumber: z.string().min(1, t('orderImportMapping.pickColumn')),
      unit: z.string(),
      supplier: z.string().min(1, t('orderImportMapping.pickColumn')),
      material: z.string(),
      materialCode: z.string(),
      quantity: z.string().min(1, t('orderImportMapping.pickColumn')),
      unitPrice: z.string().min(1, t('orderImportMapping.pickColumn')),
      expectedDeliveryDate: z.string(),
    })
    .superRefine((data, ctx) => {
      if (!data.material && !data.materialCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['material'],
          message: t('orderImportMapping.mapMaterialOrCode'),
        })
      }
    })

export interface OrderImportMappingFormProps {
  columns: string[]
  initialMapping?: OrderImportColumnMapping
  onConfirm: (mapping: OrderImportColumnMapping) => void
  onCancel: () => void
}

const FIELDS = [
  { name: 'externalRef', labelKey: 'orderImportMapping.externalRef', required: false },
  { name: 'orderNumber', labelKey: 'orderImportMapping.orderNumber', required: true },
  { name: 'unit', labelKey: 'orderImportMapping.unit', required: false },
  { name: 'supplier', labelKey: 'orderImportMapping.supplier', required: true },
  { name: 'material', labelKey: 'orderImportMapping.material', required: false },
  { name: 'materialCode', labelKey: 'orderImportMapping.materialCode', required: false },
  { name: 'quantity', labelKey: 'orderImportMapping.quantity', required: true },
  { name: 'unitPrice', labelKey: 'orderImportMapping.unitPrice', required: true },
  {
    name: 'expectedDeliveryDate',
    labelKey: 'orderImportMapping.expectedDeliveryDate',
    required: false,
  },
] as const satisfies {
  name: keyof OrderImportColumnMapping
  labelKey: string
  required: boolean
}[]

export function OrderImportMappingForm({
  columns,
  initialMapping,
  onConfirm,
  onCancel,
}: OrderImportMappingFormProps) {
  const { t } = useTranslation('comparisons')
  const mappingSchema = useMemo(() => makeMappingSchema(t), [t])
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderImportColumnMapping>({
    resolver: zodResolver(mappingSchema),
    defaultValues: initialMapping ?? {
      externalRef: '',
      orderNumber: '',
      unit: '',
      supplier: '',
      material: '',
      materialCode: '',
      quantity: '',
      unitPrice: '',
      expectedDeliveryDate: '',
    },
  })

  function submit(values: OrderImportColumnMapping) {
    onConfirm(values)
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">{t('orderImportMapping.description')}</p>
      {FIELDS.map((field) => (
        <div key={field.name} className="flex flex-col gap-1">
          <label
            htmlFor={`order-mapping-${field.name}`}
            className="text-sm font-medium text-ink"
          >
            {t(field.labelKey)}
          </label>
          <select
            id={`order-mapping-${field.name}`}
            {...register(field.name)}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">
              {field.required ? 'Selecione…' : t('orderImportMapping.doNotMap')}
            </option>
            {columns.map((column) => (
              <option key={column} value={column}>
                {column}
              </option>
            ))}
          </select>
          {errors[field.name] && (
            <p className="text-xs text-accent">{errors[field.name]?.message}</p>
          )}
        </div>
      ))}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('orderImportMappingForm.cancelar')}
        </Button>
        <Button type="submit">{t('orderImportMappingForm.confirmarMapeamento')}</Button>
      </div>
    </form>
  )
}
