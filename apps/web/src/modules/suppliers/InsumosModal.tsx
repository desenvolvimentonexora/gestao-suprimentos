import { useDisplayNames } from '../../core/materials'
import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Input, Modal } from '../../components'
import type { MaterialRow, MaterialVariantRow } from './types'
import { useTranslation } from 'react-i18next'

export interface InsumosModalProps {
  isOpen: boolean
  onClose: () => void
  materials: MaterialRow[]
  variants: MaterialVariantRow[]
  onCreateVariant: (
    materialId: string,
    code: string,
    description: string,
    unitOfMeasure: string,
  ) => void
  isCreating: boolean
  onDeleteVariant: (variantId: string) => void
  isDeleting: boolean
}

function variantLabel(
  variant: {
    materialName: string
    code: string | null
    description: string | null
    unitOfMeasure?: string | null
  },
  displayMaterial: (name: string) => string,
) {
  const parts = [
    displayMaterial(variant.materialName),
    variant.code,
    variant.description,
  ].filter(Boolean)
  const label = parts.join(' — ')
  return variant.unitOfMeasure ? `${label} (${variant.unitOfMeasure})` : label
}

export function InsumosModal({
  isOpen,
  onClose,
  materials,
  variants,
  onCreateVariant,
  isCreating,
  onDeleteVariant,
  isDeleting,
}: InsumosModalProps) {
  const { t } = useTranslation('suppliers')
  const displayName = useDisplayNames()
  const [search, setSearch] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const [materialId, setMaterialId] = useState(materials[0]?.id ?? '')
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [unitOfMeasure, setUnitOfMeasure] = useState('')

  const normalizedSearch = search.trim().toLowerCase()
  const filteredVariants =
    normalizedSearch.length > 0
      ? variants.filter((variant) =>
          [variant.materialName, variant.code, variant.description]
            .filter((value): value is string => Boolean(value))
            .some((value) => value.toLowerCase().includes(normalizedSearch)),
        )
      : variants

  function openNewForm() {
    setMaterialId(materials[0]?.id ?? '')
    setCode('')
    setDescription('')
    setUnitOfMeasure('')
    setShowNewForm(true)
  }

  function closeNewForm() {
    setShowNewForm(false)
  }

  function handleCreate() {
    if (!materialId || !code.trim()) return
    onCreateVariant(materialId, code.trim(), description.trim(), unitOfMeasure.trim())
    closeNewForm()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('insumosModal.insumos')}
      maxWidthClassName="max-w-2xl"
    >
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <input
            type="search"
            placeholder={t('insumosModal.buscarPorMaterialCodigoOu')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          {!showNewForm && (
            <Button type="button" onClick={openNewForm}>
              {t('insumosModal.novoInsumo')}
            </Button>
          )}
        </div>

        {showNewForm && (
          <div className="flex flex-col gap-2 rounded border border-line p-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="insumo-material" className="text-sm font-medium text-ink">
                {t('insumosModal.material')}
              </label>
              <select
                id="insumo-material"
                value={materialId}
                onChange={(e) => setMaterialId(e.target.value)}
                className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
              >
                {materials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label={t('insumosModal.codigo')}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Input
              label={t('insumosModal.descricao')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Input
              label={t('insumosModal.unidade')}
              value={unitOfMeasure}
              onChange={(e) => setUnitOfMeasure(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={handleCreate}
                disabled={!materialId || !code.trim() || isCreating}
              >
                {t('insumosModal.adicionarInsumo')}
              </Button>
              <Button type="button" variant="ghost" onClick={closeNewForm}>
                {t('insumosModal.cancelar')}
              </Button>
            </div>
          </div>
        )}

        <div className="flex max-h-80 flex-col divide-y divide-line overflow-y-auto">
          {filteredVariants.length === 0 ? (
            <p className="py-4 text-sm text-ink-muted">
              {t('insumosModal.nenhumInsumoEncontrado')}
            </p>
          ) : (
            filteredVariants.map((variant) => (
              <div
                key={variant.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <span className="text-sm text-ink">
                  {variantLabel(variant, displayName.material)}
                </span>
                <button
                  type="button"
                  aria-label={t('insumosModal.deleteItem', {
                    name: variantLabel(variant, displayName.material),
                  })}
                  onClick={() => onDeleteVariant(variant.id)}
                  disabled={isDeleting}
                  className="shrink-0 text-ink-muted hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}
