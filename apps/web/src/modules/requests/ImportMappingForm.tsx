import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { TFunction } from 'i18next'
import { z } from 'zod'
import { Button } from '../../components'
import type { ImportColumnMapping } from './types'
import { useTranslation } from 'react-i18next'

// Alguns exports de ERP não têm uma coluna de "material genérico" — só
// código do insumo e descrição específica. Por isso material e código não
// são cada um obrigatório sozinho, mas pelo menos um dos dois precisa estar
// mapeado (é o que identifica o insumo no parseImportRows/buildMaterialLookup).
const makeMappingSchema = (t: TFunction<'requests'>) =>
  z
    .object({
      unit: z.string().min(1, t('importMapping.pickColumn')),
      material: z.string(),
      materialCode: z.string(),
      quantity: z.string().min(1, t('importMapping.pickColumn')),
      unitOfMeasure: z.string(),
      neededBy: z.string(),
      externalRef: z.string(),
      status: z.string(),
      openStatusValue: z.string(),
    })
    .superRefine((data, ctx) => {
      if (!data.material && !data.materialCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['material'],
          message: t('importMapping.mapMaterialOrCode'),
        })
      }
      if (data.status && !data.openStatusValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['openStatusValue'],
          message: t('importMapping.openStatusValue'),
        })
      }
    })

export interface ImportMappingFormProps {
  columns: string[]
  initialMapping?: ImportColumnMapping
  onConfirm: (mapping: ImportColumnMapping) => void
  onCancel: () => void
}

const FIELDS = [
  { name: 'unit', labelKey: 'importMapping.unit', required: true },
  { name: 'material', labelKey: 'importMapping.material', required: false },
  { name: 'materialCode', labelKey: 'importMapping.materialCode', required: false },
  { name: 'quantity', labelKey: 'importMapping.quantity', required: true },
  { name: 'unitOfMeasure', labelKey: 'importMapping.unitOfMeasure', required: false },
  { name: 'neededBy', labelKey: 'importMapping.neededBy', required: false },
  { name: 'externalRef', labelKey: 'importMapping.externalRef', required: false },
  { name: 'status', labelKey: 'importMapping.status', required: false },
] as const satisfies {
  name: keyof ImportColumnMapping
  labelKey: string
  required: boolean
}[]

export function ImportMappingForm({
  columns,
  initialMapping,
  onConfirm,
  onCancel,
}: ImportMappingFormProps) {
  const { t } = useTranslation('requests')
  const mappingSchema = useMemo(() => makeMappingSchema(t), [t])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ImportColumnMapping>({
    resolver: zodResolver(mappingSchema),
    defaultValues: initialMapping ?? {
      unit: '',
      material: '',
      materialCode: '',
      quantity: '',
      unitOfMeasure: '',
      neededBy: '',
      externalRef: '',
      status: '',
      openStatusValue: '',
    },
  })

  // eslint-disable-next-line react-hooks/incompatible-library -- watch() do react-hook-form não é memoizável; aqui só controla a exibição condicional do campo de valor "aberto", sem risco de UI obsoleta.
  const statusColumn = watch('status')

  function submit(values: ImportColumnMapping) {
    onConfirm(values)
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">
        {t('importMappingForm.indiqueQualColunaDaPlanilha')}
      </p>
      {FIELDS.map((field) => (
        <div key={field.name} className="flex flex-col gap-1">
          <label
            htmlFor={`mapping-${field.name}`}
            className="text-sm font-medium text-ink"
          >
            {t(field.labelKey)}
          </label>
          <select
            id={`mapping-${field.name}`}
            {...register(field.name)}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">
              {field.required ? t('importMapping.select') : t('importMapping.doNotMap')}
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

          {field.name === 'status' && statusColumn && (
            <div className="mt-1 flex flex-col gap-1">
              <label
                htmlFor="mapping-openStatusValue"
                className="text-sm font-medium text-ink"
              >
                {t('importMappingForm.valorQueIndicaSolAberta')}
              </label>
              <input
                id="mapping-openStatusValue"
                type="text"
                placeholder={t('importMappingForm.exAb')}
                {...register('openStatusValue')}
                className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
              />
              <p className="text-xs text-ink-muted">
                {t('importMappingForm.linhasComOutroValorNessa')}
              </p>
              {errors.openStatusValue && (
                <p className="text-xs text-accent">{errors.openStatusValue.message}</p>
              )}
            </div>
          )}
        </div>
      ))}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('importMappingForm.cancelar')}
        </Button>
        <Button type="submit">{t('importMappingForm.confirmarMapeamento')}</Button>
      </div>
    </form>
  )
}
