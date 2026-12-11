import { useMemo } from 'react'
import type { TFunction } from 'i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button, Input, Modal } from '../../components'
import type { UnitFormValues } from './types'
import { useTranslation } from 'react-i18next'

const emptyToUndefined = (value: string) => (value.trim() ? value : undefined)

// Schema recebe t para que as mensagens de validação acompanhem o idioma ativo.
const makeUnitFormSchema = (t: TFunction<'units'>) =>
  z.object({
    name: z.string().min(1, t('validation.nameRequired')),
    cnpj: z.string(),
    zipCode: z.string(),
    street: z.string(),
    number: z.string(),
    neighborhood: z.string(),
    city: z.string(),
    state: z
      .string()
      .transform(emptyToUndefined)
      .refine((value) => !value || value.length === 2, t('validation.stateLength'))
      .transform((value) => value ?? ''),
    type: z.enum(['obra', 'escritorio', 'deposito']),
    status: z.enum(['active', 'completed', 'inactive']),
    startDate: z.string(),
    endDate: z.string(),
    engineerName: z.string(),
    engineerPhone: z.string(),
    engineerEmail: z
      .string()
      .transform(emptyToUndefined)
      .refine(
        (value) => !value || z.string().email().safeParse(value).success,
        t('validation.emailInvalid'),
      )
      .transform((value) => value ?? ''),
    adminName: z.string(),
    adminPhone: z.string(),
    adminEmail: z
      .string()
      .transform(emptyToUndefined)
      .refine(
        (value) => !value || z.string().email().safeParse(value).success,
        t('validation.emailInvalid'),
      )
      .transform((value) => value ?? ''),
  })

type FormShape = z.infer<ReturnType<typeof makeUnitFormSchema>>

export interface UnitFormModalProps {
  isOpen: boolean
  onClose: () => void
  mode: 'create' | 'edit'
  initialValues?: UnitFormValues
  onSubmit: (values: UnitFormValues) => void
  isSubmitting: boolean
}

function toFormShape(values?: UnitFormValues): FormShape {
  return {
    name: values?.name ?? '',
    cnpj: values?.cnpj ?? '',
    zipCode: values?.zipCode ?? '',
    street: values?.street ?? '',
    number: values?.number ?? '',
    neighborhood: values?.neighborhood ?? '',
    city: values?.city ?? '',
    state: values?.state ?? '',
    type: values?.type ?? 'obra',
    status: values?.status ?? 'active',
    startDate: values?.startDate ?? '',
    endDate: values?.endDate ?? '',
    engineerName: values?.engineerName ?? '',
    engineerPhone: values?.engineerPhone ?? '',
    engineerEmail: values?.engineerEmail ?? '',
    adminName: values?.adminName ?? '',
    adminPhone: values?.adminPhone ?? '',
    adminEmail: values?.adminEmail ?? '',
  }
}

export function UnitFormModal({
  isOpen,
  onClose,
  mode,
  initialValues,
  onSubmit,
  isSubmitting,
}: UnitFormModalProps) {
  const { t } = useTranslation('units')
  const unitFormSchema = useMemo(() => makeUnitFormSchema(t), [t])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormShape>({
    resolver: zodResolver(unitFormSchema),
    defaultValues: toFormShape(initialValues),
  })

  // eslint-disable-next-line react-hooks/incompatible-library -- watch() do react-hook-form não é memoizável; aqui só controla a exibição condicional de campos, sem risco de UI obsoleta.
  const type = watch('type')

  function submit(values: FormShape) {
    onSubmit(values)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? t('unitFormModal.newUnit') : t('unitFormModal.editUnit')}
    >
      <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('unitFormModal.nome')}
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="flex flex-col gap-1">
            <label htmlFor="unit-type" className="text-sm font-medium text-ink">
              {t('unitFormModal.tipo')}
            </label>
            <select
              id="unit-type"
              {...register('type')}
              className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
            >
              <option value="obra">{t('unitFormModal.obra')}</option>
              <option value="escritorio">{t('unitFormModal.escritorio')}</option>
              <option value="deposito">{t('unitFormModal.deposito')}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="unit-status" className="text-sm font-medium text-ink">
            {t('unitFormModal.status')}
          </label>
          <select
            id="unit-status"
            {...register('status')}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="active">{t('unitFormModal.ativa')}</option>
            <option value="completed">{t('unitFormModal.concluida')}</option>
            <option value="inactive">{t('unitFormModal.inativa')}</option>
          </select>
        </div>

        <Input label={t('unitFormModal.cnpj')} {...register('cnpj')} />

        <div className="border-t border-line pt-3">
          <p className="text-sm font-medium text-ink">{t('unitFormModal.endereco')}</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label={t('unitFormModal.cep')} {...register('zipCode')} />
            <Input
              label={t('unitFormModal.uf')}
              error={errors.state?.message}
              {...register('state')}
            />
            <Input label={t('unitFormModal.logradouro')} {...register('street')} />
            <Input label={t('unitFormModal.numero')} {...register('number')} />
            <Input label={t('unitFormModal.bairro')} {...register('neighborhood')} />
            <Input label={t('unitFormModal.cidade')} {...register('city')} />
          </div>
        </div>

        {type === 'obra' && (
          <div className="border-t border-line pt-3">
            <p className="text-sm font-medium text-ink">{t('unitFormModal.datas')}</p>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={t('unitFormModal.inicioPrevisto')}
                type="date"
                {...register('startDate')}
              />
              <Input
                label={t('unitFormModal.terminoPrevisto')}
                type="date"
                {...register('endDate')}
              />
            </div>
          </div>
        )}

        <div className="border-t border-line pt-3">
          <p className="text-sm font-medium text-ink">
            {t('unitFormModal.responsavelTecnico')}
          </p>
          <Input
            label={t('unitFormModal.nomeDoEngenheiro')}
            {...register('engineerName')}
          />
          <Input
            label={t('unitFormModal.telefoneDoEngenheiro')}
            {...register('engineerPhone')}
          />
          <Input
            label={t('unitFormModal.eMailDoEngenheiro')}
            type="email"
            error={errors.engineerEmail?.message}
            {...register('engineerEmail')}
          />
        </div>

        <div className="border-t border-line pt-3">
          <p className="text-sm font-medium text-ink">
            {t('unitFormModal.responsavelAdministrativo')}
          </p>
          <Input
            label={t('unitFormModal.nomeDoAdministrativo')}
            {...register('adminName')}
          />
          <Input
            label={t('unitFormModal.telefoneDoAdministrativo')}
            {...register('adminPhone')}
          />
          <Input
            label={t('unitFormModal.eMailDoAdministrativo')}
            type="email"
            error={errors.adminEmail?.message}
            {...register('adminEmail')}
          />
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {mode === 'create'
            ? t('unitFormModal.createUnit')
            : t('unitFormModal.saveChanges')}
        </Button>
      </form>
    </Modal>
  )
}
