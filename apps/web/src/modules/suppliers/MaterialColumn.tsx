import { useState, type FormEvent } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button, Input } from '../../components'
import { filterMaterials } from './filterMaterials'
import { guessMaterialIcon } from './guessMaterialIcon'
import type { CategoryRow, MaterialRow } from './types'
import { useTranslation } from 'react-i18next'

export interface MaterialColumnProps {
  materials: MaterialRow[]
  categories: CategoryRow[]
  selectedCategoryId: string | null
  selectedMaterialId: string | null
  onSelectMaterial: (materialId: string) => void
  onCreateMaterial: (name: string, categoryId: string, icon: string) => void
  onUpdateMaterial: (
    materialId: string,
    name: string,
    categoryId: string,
    icon: string,
  ) => void
  onDeleteMaterial: (materialId: string) => void
  materialSearch: string
  showNewForm: boolean
  onCloseNewForm: () => void
  onOpenReport: () => void
}

interface MaterialFormValues {
  name: string
  categoryId: string
  icon: string
}

function MaterialForm({
  categories,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  categories: CategoryRow[]
  initialValues?: MaterialFormValues
  submitLabel: string
  onSubmit: (values: MaterialFormValues) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('suppliers')
  const [name, setName] = useState(initialValues?.name ?? '')
  const [categoryId, setCategoryId] = useState(
    initialValues?.categoryId ?? categories[0]?.id ?? '',
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !categoryId) return
    const icon = initialValues?.icon ?? guessMaterialIcon(name)
    onSubmit({ name: name.trim(), categoryId, icon })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded border border-line p-3"
    >
      <Input
        label={t('materialColumn.nomeDoMaterial')}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="material-category" className="text-sm font-medium text-ink">
          {t('materialColumn.categoria')}
        </label>
        <select
          id="material-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <Button type="submit">{submitLabel}</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t('materialColumn.cancelar')}
        </Button>
      </div>
    </form>
  )
}

export function MaterialColumn({
  materials,
  categories,
  selectedCategoryId,
  selectedMaterialId,
  onSelectMaterial,
  onCreateMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  materialSearch,
  showNewForm,
  onCloseNewForm,
  onOpenReport,
}: MaterialColumnProps) {
  const { t } = useTranslation('suppliers')
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null)

  const visibleMaterials = filterMaterials(materials, {
    categoryId: selectedCategoryId,
    search: materialSearch,
  })

  return (
    <div className="flex flex-col gap-3">
      {showNewForm && (
        <MaterialForm
          categories={categories}
          submitLabel={t('materialColumn.criarMaterial')}
          onSubmit={({ name, categoryId, icon }) => {
            onCreateMaterial(name, categoryId, icon)
            onCloseNewForm()
          }}
          onCancel={onCloseNewForm}
        />
      )}

      <Button variant="info" onClick={onOpenReport}>
        {t('materialColumn.relatorioDeFornecedores')}
      </Button>

      <div className="flex flex-col divide-y divide-line">
        {visibleMaterials.map((material) => {
          if (editingMaterialId === material.id) {
            return (
              <div key={material.id} className="py-2">
                <MaterialForm
                  categories={categories}
                  initialValues={{
                    name: material.name,
                    categoryId: material.categoryId,
                    icon: material.icon,
                  }}
                  submitLabel={t('materialColumn.salvar')}
                  onSubmit={({ name, categoryId, icon }) => {
                    onUpdateMaterial(material.id, name, categoryId, icon)
                    setEditingMaterialId(null)
                  }}
                  onCancel={() => setEditingMaterialId(null)}
                />
              </div>
            )
          }

          const isSelected = selectedMaterialId === material.id

          return (
            <div
              key={material.id}
              className={`group flex items-center justify-between border-l-4 px-2 py-2 ${
                isSelected ? 'border-primary bg-primary/5' : 'border-transparent'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectMaterial(material.id)}
                className="flex-1 truncate text-left text-sm text-ink hover:text-primary"
              >
                {material.name}
              </button>
              <div className="invisible flex items-center gap-2 group-hover:visible">
                <button
                  type="button"
                  aria-label={t('materialColumn.edit', { name: material.name })}
                  onClick={() => setEditingMaterialId(material.id)}
                  className="text-amber-600 hover:text-amber-700"
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t('materialColumn.delete', { name: material.name })}
                  onClick={() => onDeleteMaterial(material.id)}
                  className="text-ink-muted hover:text-red-600"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
              <span className="shrink-0 pl-2 text-xs text-ink-muted">
                ({material.supplierCount})
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
