import { useState, type FormEvent } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button, Input } from '../../components'
import { filterMaterials } from './filterMaterials'
import { guessMaterialIcon } from './guessMaterialIcon'
import type {
  CategoryRow,
  MaterialFormValues,
  MaterialRow,
  MaterialTranslationSuggestion,
} from './types'
import { TranslateMaterialsModal } from './TranslateMaterialsModal'
import { useLocale } from '../../core/i18n'
import { getDisplayName, isTranslationStale } from '../../lib/displayName'
import { useTranslation } from 'react-i18next'

export interface MaterialColumnProps {
  materials: MaterialRow[]
  categories: CategoryRow[]
  selectedCategoryId: string | null
  selectedMaterialId: string | null
  onSelectMaterial: (materialId: string) => void
  onCreateMaterial: (values: MaterialFormValues) => void
  onUpdateMaterial: (materialId: string, values: MaterialFormValues) => void
  onSuggestTranslations: (
    items: { id: string; name: string }[],
  ) => Promise<MaterialTranslationSuggestion[]>
  onSaveTranslations: (
    rows: { id: string; name: string; en: string; es: string }[],
  ) => Promise<void>
  onDeleteMaterial: (materialId: string) => void
  materialSearch: string
  showNewForm: boolean
  onCloseNewForm: () => void
  onOpenReport: () => void
}

function MaterialForm({
  categories,
  initialValues,
  initialTranslation,
  onSuggest,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  categories: CategoryRow[]
  initialValues?: MaterialFormValues
  initialTranslation?: { enabled: boolean; en: string; es: string; stale: boolean }
  onSuggest: (
    items: { id: string; name: string }[],
  ) => Promise<MaterialTranslationSuggestion[]>
  submitLabel: string
  onSubmit: (values: MaterialFormValues) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('suppliers')
  const locale = useLocale()
  const [name, setName] = useState(initialValues?.name ?? '')
  const [translateEnabled, setTranslateEnabled] = useState(
    initialTranslation?.enabled ?? false,
  )
  const [en, setEn] = useState(initialTranslation?.en ?? '')
  const [es, setEs] = useState(initialTranslation?.es ?? '')
  const [touched, setTouched] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const [suggestError, setSuggestError] = useState<string | null>(null)
  const nameChanged = initialValues !== undefined && name.trim() !== initialValues.name
  const showStale =
    translateEnabled && !touched && (nameChanged || Boolean(initialTranslation?.stale))

  async function suggest() {
    if (!name.trim()) return
    setSuggesting(true)
    setSuggestError(null)
    try {
      const [result] = await onSuggest([{ id: 'form', name: name.trim() }])
      if (result) {
        setEn(result.en)
        setEs(result.es)
        setTouched(true)
      }
    } catch (e) {
      setSuggestError(e instanceof Error ? e.message : t('materialTranslation.failed'))
    } finally {
      setSuggesting(false)
    }
  }
  const [categoryId, setCategoryId] = useState(
    initialValues?.categoryId ?? categories[0]?.id ?? '',
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !categoryId) return
    const icon = initialValues?.icon ?? guessMaterialIcon(name)
    onSubmit({
      name: name.trim(),
      categoryId,
      icon,
      translation: {
        enabled: translateEnabled,
        en,
        es,
        keepSource: !touched && Boolean(initialTranslation?.enabled),
      },
    })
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
              {getDisplayName(category, locale)}
            </option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={translateEnabled}
          onChange={(e) => {
            setTranslateEnabled(e.target.checked)
            if (e.target.checked && !en && !es && name.trim()) void suggest()
          }}
        />
        {t('materialTranslation.translateThis')}
      </label>
      {translateEnabled && (
        <div className="flex flex-col gap-2">
          <Input
            label={t('materialTranslation.nameEn')}
            value={en}
            onChange={(e) => {
              setEn(e.target.value)
              setTouched(true)
            }}
          />
          <Input
            label={t('materialTranslation.nameEs')}
            value={es}
            onChange={(e) => {
              setEs(e.target.value)
              setTouched(true)
            }}
          />
          {showStale && (
            <p role="status" className="text-xs text-amber-700">
              {t('materialTranslation.stale')}
            </p>
          )}
          {suggestError && (
            <p role="alert" className="text-xs text-red-700">
              {suggestError}
            </p>
          )}
          <Button
            type="button"
            variant="secondary"
            disabled={suggesting || !name.trim()}
            onClick={() => void suggest()}
          >
            {suggesting
              ? t('materialTranslation.suggesting')
              : t('materialTranslation.suggest')}
          </Button>
        </div>
      )}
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
  onSuggestTranslations,
  onSaveTranslations,
  onDeleteMaterial,
  materialSearch,
  showNewForm,
  onCloseNewForm,
  onOpenReport,
}: MaterialColumnProps) {
  const { t } = useTranslation('suppliers')
  const locale = useLocale()
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [translateOpen, setTranslateOpen] = useState(false)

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
          onSuggest={onSuggestTranslations}
          onSubmit={(values) => {
            onCreateMaterial(values)
            onCloseNewForm()
          }}
          onCancel={onCloseNewForm}
        />
      )}

      <Button variant="info" onClick={onOpenReport}>
        {t('materialColumn.relatorioDeFornecedores')}
      </Button>
      {selectedIds.length > 0 && (
        <Button variant="secondary" onClick={() => setTranslateOpen(true)}>
          {t('materialTranslation.translateSelected', { count: selectedIds.length })}
        </Button>
      )}
      {translateOpen && (
        <TranslateMaterialsModal
          isOpen
          materials={materials.filter((m) => selectedIds.includes(m.id))}
          onClose={() => setTranslateOpen(false)}
          onSuggest={onSuggestTranslations}
          onConfirm={async (rows) => {
            await onSaveTranslations(rows)
            setSelectedIds([])
          }}
        />
      )}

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
                  initialTranslation={{
                    enabled: Boolean(material.translate_enabled),
                    en: material.name_i18n?.en ?? '',
                    es: material.name_i18n?.es ?? '',
                    stale: isTranslationStale(material),
                  }}
                  onSuggest={onSuggestTranslations}
                  submitLabel={t('materialColumn.salvar')}
                  onSubmit={(values) => {
                    onUpdateMaterial(material.id, values)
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
              <input
                type="checkbox"
                className="mr-2"
                aria-label={t('materialTranslation.selectMaterial', {
                  name: material.name,
                })}
                checked={selectedIds.includes(material.id)}
                onChange={(e) =>
                  setSelectedIds((current) =>
                    e.target.checked
                      ? [...current, material.id]
                      : current.filter((id) => id !== material.id),
                  )
                }
              />
              <button
                type="button"
                onClick={() => onSelectMaterial(material.id)}
                className="flex-1 truncate text-left text-sm text-ink hover:text-primary"
              >
                {getDisplayName(material, locale)}
              </button>
              {isTranslationStale(material) && (
                <span className="shrink-0 pl-2 text-xs text-amber-700">
                  {t('materialTranslation.staleBadge')}
                </span>
              )}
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
