import { Award, Mail, Package, Phone, Search, Star, User, Users } from 'lucide-react'
import { Badge, Button, ComingSoonButton } from '../../components'
import { getSupplierColor } from './supplierColor'
import type { SupplierRow } from './types'
import { useTranslation } from 'react-i18next'

export type SupplierPopupKind = 'certificados' | 'materiais' | 'avaliacoes'

export interface SupplierCardProps {
  supplier: SupplierRow
  isFavorite: boolean
  onToggleFavorite: (supplierId: string) => void
  onOpenPopup: (kind: SupplierPopupKind, supplierId: string) => void
  onEdit: (supplierId: string) => void
  onDelete: (supplierId: string) => void
  onFindSimilar: (supplierId: string) => void
  onMoveToOtherMaterial: (supplierId: string) => void
}

const INDICATORS: {
  kind: SupplierPopupKind
  labelKey: string
  icon: typeof Award
  iconClassName: string
  stripeClassName: string
}[] = [
  {
    kind: 'certificados',
    labelKey: 'supplierCard.certificates',
    icon: Award,
    iconClassName: 'text-teal-700',
    stripeClassName: 'border-t-teal-700',
  },
  {
    kind: 'materiais',
    labelKey: 'supplierCard.materials',
    icon: Package,
    iconClassName: 'text-purple-600',
    stripeClassName: 'border-t-purple-600',
  },
  {
    kind: 'avaliacoes',
    labelKey: 'supplierCard.evaluations',
    icon: Star,
    iconClassName: 'text-amber-700',
    stripeClassName: 'border-t-amber-700',
  },
]

export function SupplierCard({
  supplier,
  isFavorite,
  onToggleFavorite,
  onOpenPopup,
  onEdit,
  onDelete,
  onFindSimilar,
  onMoveToOtherMaterial,
}: SupplierCardProps) {
  const { t } = useTranslation('suppliers')
  const avatarColor = getSupplierColor(supplier.id)
  const isActive = supplier.status === 'active'

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor.avatar}`}
          >
            {supplier.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-ink">{supplier.name}</p>
            <p className="text-sm text-ink-muted">{supplier.city}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label={
            isFavorite ? t('supplierCard.removeFavorite') : t('supplierCard.markFavorite')
          }
          onClick={() => onToggleFavorite(supplier.id)}
          className={
            isFavorite ? 'text-amber-500' : 'text-ink-muted hover:text-amber-500'
          }
        >
          <Star
            size={18}
            fill={isFavorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {supplier.type && (
          <Badge className="border-blue-200 bg-blue-50 text-blue-700">
            {supplier.type}
          </Badge>
        )}
        <span className="flex items-center gap-1 text-xs text-ink-muted">
          <span
            data-testid="status-dot"
            className={`h-2 w-2 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-ink-muted'}`}
            aria-hidden="true"
          />
          {isActive ? t('shared.active') : t('shared.inactive')}
        </span>
      </div>

      {supplier.mainContact && (
        <div className="flex flex-col gap-1 text-sm text-ink-muted">
          <span className="flex items-center gap-2 text-ink">
            <User size={14} className="text-ink-muted" aria-hidden="true" />
            {supplier.mainContact.name}
          </span>
          {supplier.mainContact.phone && (
            <span className="flex items-center gap-2">
              <Phone size={14} className="text-ink-muted" aria-hidden="true" />
              {supplier.mainContact.phone}
            </span>
          )}
          {supplier.mainContact.email && (
            <span className="flex items-center gap-2">
              <Mail size={14} className="text-ink-muted" aria-hidden="true" />
              {supplier.mainContact.email}
            </span>
          )}
        </div>
      )}

      {supplier.createdByName && (
        <p className="text-xs text-ink-muted">
          {t('supplierCard.createdBy', { name: supplier.createdByName })}
        </p>
      )}

      <div className="flex flex-col gap-1 border-t border-line pt-3">
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span className="flex items-center gap-1">
            <Users size={14} aria-hidden="true" />
            {t('supplierCard.contatosDaEmpresa')}
          </span>
          <button type="button" className="text-blue-700 hover:underline">
            {t('supplierCard.adicionar')}
          </button>
        </div>
        <p className="text-xs text-ink-muted">
          {t('supplierCard.nenhumContatoExtraCliqueEm')}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {INDICATORS.map(
          ({ kind, labelKey, icon: Icon, iconClassName, stripeClassName }) => (
            <button
              key={kind}
              type="button"
              data-testid={`indicator-${kind}`}
              onClick={() => onOpenPopup(kind, supplier.id)}
              className={`flex flex-col items-center gap-1 rounded-md border border-t-4 border-line bg-surface px-2 py-2 text-ink hover:shadow-sm ${stripeClassName}`}
            >
              <Icon size={18} className={iconClassName} aria-hidden="true" />
              <span className="text-xs font-medium">
                {t(labelKey as 'supplierCard.certificates')}
              </span>
            </button>
          ),
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => onEdit(supplier.id)}
        >
          {t('supplierCard.editar')}
        </Button>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => onOpenPopup('avaliacoes', supplier.id)}
        >
          {t('supplierCard.avaliar')}
        </Button>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => onFindSimilar(supplier.id)}
        >
          <Search size={14} className="mr-1 inline" aria-hidden="true" />
          {t('supplierCard.semelhantes')}
        </Button>
        <ComingSoonButton
          label={t('supplierCard.copiar')}
          variant="secondary"
          className="w-full"
        />
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => onMoveToOtherMaterial(supplier.id)}
        >
          {t('supplierCard.mover')}
        </Button>
        <Button variant="danger" className="w-full" onClick={() => onDelete(supplier.id)}>
          {t('supplierCard.excluir')}
        </Button>
      </div>
    </div>
  )
}
