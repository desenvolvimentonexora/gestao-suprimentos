import { getIconComponent } from './iconMap'
import type { CategoryRow } from './types'
import { useLocale } from '../../core/i18n'
import { getDisplayName } from '../../lib/displayName'
import { useTranslation } from 'react-i18next'

export interface CategoryColumnProps {
  categories: CategoryRow[]
  selectedCategoryId: string | null
  onSelect: (categoryId: string | null) => void
}

function CategoryItem({
  label,
  icon,
  selected,
  onClick,
}: {
  label: string
  icon: string
  selected: boolean
  onClick: () => void
}) {
  const Icon = getIconComponent(icon)
  return (
    <button
      type="button"
      aria-current={selected ? 'true' : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm transition duration-DEFAULT ${
        selected ? 'bg-primary font-medium text-white' : 'text-ink-muted hover:bg-bg'
      }`}
    >
      {/* eslint-disable-next-line react-hooks/static-components -- ICON_MAP é um mapa estático; o mesmo nome sempre resolve ao mesmo componente. */}
      <Icon
        size={16}
        className={selected ? 'text-white' : 'text-ink-muted'}
        aria-hidden="true"
      />
      {label}
    </button>
  )
}

export function CategoryColumn({
  categories,
  selectedCategoryId,
  onSelect,
}: CategoryColumnProps) {
  const { t } = useTranslation('suppliers')
  const locale = useLocale()
  return (
    <div className="flex flex-col gap-1">
      <CategoryItem
        label={t('categoryColumn.todos')}
        icon="layout-grid"
        selected={selectedCategoryId === null}
        onClick={() => onSelect(null)}
      />
      {categories.map((category) => (
        <CategoryItem
          key={category.id}
          label={getDisplayName(category, locale)}
          icon={category.icon}
          selected={selectedCategoryId === category.id}
          onClick={() => onSelect(category.id)}
        />
      ))}
    </div>
  )
}
