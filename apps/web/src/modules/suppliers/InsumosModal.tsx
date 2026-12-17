import { useDisplayNames } from '../../core/materials'
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button, Input, Modal } from '../../components'
import type {
  MaterialRow,
  MaterialTranslationSuggestion,
  MaterialVariantRow,
  VariantUpdateInput,
} from './types'
import { TranslateMaterialsModal } from './TranslateMaterialsModal'
import { Spinner } from '../../components'
import { useLocale } from '../../core/i18n'
import { isTranslationStale } from '../../lib/displayName'
import {
  displayValueToM2,
  formatArea,
  getAreaUnit,
  m2ToDisplayValue,
} from '../../lib/area'
import {
  DIMENSION_KEYS,
  displayValueToMm,
  formatDimensions,
  getLengthUnit,
  mmToDisplayValue,
  type DimensionKey,
  type Dimensions,
} from '../../lib/length'
import {
  displayValueToKg,
  formatWeight,
  getWeightUnit,
  kgToDisplayValue,
} from '../../lib/weight'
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
    translation?: { en: string; es: string },
    weightKg?: number | null,
    dimensions?: Dimensions,
    areaM2?: number | null,
  ) => void
  onSuggestTranslations: (
    items: { id: string; name: string }[],
  ) => Promise<MaterialTranslationSuggestion[]>
  onSaveTranslations: (
    rows: { id: string; name: string; en: string; es: string }[],
  ) => Promise<void>
  onUpdateVariant: (id: string, input: VariantUpdateInput) => void
  isCreating: boolean
  onDeleteVariant: (variantId: string) => void
  isDeleting: boolean
}

const EMPTY_DIMS: Record<DimensionKey, string> = {
  length_mm: '',
  width_mm: '',
  height_mm: '',
  diameter_mm: '',
}

function formatFieldNumber(n: number, locale: string): string {
  return n.toLocaleString(locale, { maximumFractionDigits: 4, useGrouping: false })
}

function parseDecimal(raw: string): number | null {
  return raw.trim() === '' ? null : Number(raw.replace(',', '.'))
}

function variantLabel(
  variant: {
    materialName: string
    code: string | null
    description: string | null
    unitOfMeasure?: string | null
  },
  displayMaterial: (name: string) => string,
  displayDescription: (text: string) => string = (text) => text,
) {
  const parts = [
    displayMaterial(variant.materialName),
    variant.code,
    variant.description ? displayDescription(variant.description) : variant.description,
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
  onSuggestTranslations,
  onSaveTranslations,
  onUpdateVariant,
  isCreating,
  onDeleteVariant,
  isDeleting,
}: InsumosModalProps) {
  const { t } = useTranslation('suppliers')
  const displayName = useDisplayNames()
  const locale = useLocale()
  const [search, setSearch] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const [editing, setEditing] = useState<{
    id: string
    original: MaterialVariantRow
    weight: string
    area: string
    dims: Record<DimensionKey, string>
  } | null>(null)
  const [materialId, setMaterialId] = useState(materials[0]?.id ?? '')
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [unitOfMeasure, setUnitOfMeasure] = useState('')
  const [weight, setWeight] = useState('')
  const [area, setArea] = useState('')
  const [dims, setDims] = useState<Record<DimensionKey, string>>(EMPTY_DIMS)
  const [translateEnabled, setTranslateEnabled] = useState(false)
  const [en, setEn] = useState('')
  const [es, setEs] = useState('')
  const [suggesting, setSuggesting] = useState(false)
  const [suggestError, setSuggestError] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [translateOpen, setTranslateOpen] = useState(false)

  async function suggest() {
    if (!description.trim()) return
    setSuggesting(true)
    setSuggestError(null)
    try {
      const [result] = await onSuggestTranslations([
        { id: 'form', name: description.trim() },
      ])
      if (result) {
        setEn(result.en)
        setEs(result.es)
      }
    } catch (e) {
      setSuggestError(e instanceof Error ? e.message : t('materialTranslation.failed'))
    } finally {
      setSuggesting(false)
    }
  }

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
    setWeight('')
    setArea('')
    setDims(EMPTY_DIMS)
    setTranslateEnabled(false)
    setEn('')
    setEs('')
    setSuggestError(null)
    setShowNewForm(true)
  }

  function closeNewForm() {
    setShowNewForm(false)
    setEditing(null)
  }

  function openEditForm(variant: MaterialVariantRow) {
    const field = (n: number | null | undefined) =>
      n == null ? '' : formatFieldNumber(n, locale)
    const weightField = field(
      variant.weight_kg == null ? null : kgToDisplayValue(variant.weight_kg, locale),
    )
    const areaField = field(
      variant.area_m2 == null ? null : m2ToDisplayValue(variant.area_m2, locale),
    )
    const dimFields = Object.fromEntries(
      DIMENSION_KEYS.map((k) => [
        k,
        field(variant[k] == null ? null : mmToDisplayValue(variant[k], locale)),
      ]),
    ) as Record<DimensionKey, string>
    setMaterialId(variant.materialId)
    setCode(variant.code ?? '')
    setDescription(variant.description ?? '')
    setUnitOfMeasure(variant.unitOfMeasure ?? '')
    setWeight(weightField)
    setArea(areaField)
    setDims(dimFields)
    setTranslateEnabled(Boolean(variant.translate_enabled))
    setEn(variant.description_i18n?.en ?? '')
    setEs(variant.description_i18n?.es ?? '')
    setSuggestError(null)
    setEditing({
      id: variant.id,
      original: variant,
      weight: weightField,
      area: areaField,
      dims: dimFields,
    })
    setShowNewForm(true)
  }

  const weightUnit = getWeightUnit(locale)
  const parsedWeight = weight.trim() === '' ? null : Number(weight.replace(',', '.'))
  const weightInvalid =
    parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 0)

  const areaUnit = getAreaUnit(locale)
  const parsedArea = parseDecimal(area)
  const areaInvalid =
    parsedArea !== null && (!Number.isFinite(parsedArea) || parsedArea < 0)
  const lengthUnit = getLengthUnit(locale)
  const dimensionLabels = {
    length_mm: t('insumoDimensions.short.length_mm'),
    width_mm: t('insumoDimensions.short.width_mm'),
    height_mm: t('insumoDimensions.short.height_mm'),
    diameter_mm: t('insumoDimensions.short.diameter_mm'),
  }
  const parsedDims = DIMENSION_KEYS.map((k) => [k, parseDecimal(dims[k])] as const)
  const dimsInvalid = parsedDims.some(
    ([, v]) => v !== null && (!Number.isFinite(v) || v < 0),
  )

  function handleCreate() {
    if (!materialId || !code.trim() || weightInvalid || dimsInvalid || areaInvalid) return
    if (editing) {
      // Campo que o usuário não tocou mantém o valor gravado (evita perder precisão na ida e volta de unidades).
      const o = editing.original
      onUpdateVariant(editing.id, {
        materialId,
        code: code.trim(),
        description: description.trim(),
        unitOfMeasure: unitOfMeasure.trim(),
        translation:
          translateEnabled && description.trim()
            ? { en: en.trim(), es: es.trim() }
            : undefined,
        weightKg:
          weight === editing.weight
            ? (o.weight_kg ?? null)
            : parsedWeight === null
              ? null
              : displayValueToKg(parsedWeight, locale),
        areaM2:
          area === editing.area
            ? (o.area_m2 ?? null)
            : parsedArea === null
              ? null
              : displayValueToM2(parsedArea, locale),
        dimensions: Object.fromEntries(
          parsedDims.map(([k, v]) => [
            k,
            dims[k] === editing.dims[k]
              ? (o[k] ?? null)
              : v === null
                ? null
                : displayValueToMm(v, locale),
          ]),
        ) as Dimensions,
      })
      closeNewForm()
      return
    }
    onCreateVariant(
      materialId,
      code.trim(),
      description.trim(),
      unitOfMeasure.trim(),
      translateEnabled && description.trim()
        ? { en: en.trim(), es: es.trim() }
        : undefined,
      parsedWeight === null ? null : displayValueToKg(parsedWeight, locale),
      Object.fromEntries(
        parsedDims.map(([k, v]) => [k, v === null ? null : displayValueToMm(v, locale)]),
      ) as Dimensions,
      parsedArea === null ? null : displayValueToM2(parsedArea, locale),
    )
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
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={translateEnabled}
                disabled={!description.trim()}
                onChange={(e) => {
                  setTranslateEnabled(e.target.checked)
                  if (e.target.checked && !en && !es) void suggest()
                }}
              />
              {t('insumoTranslation.translateThis')}
            </label>
            {!description.trim() && (
              <p className="text-xs text-ink-muted">
                {t('insumoTranslation.needsDescription')}
              </p>
            )}
            {translateEnabled && description.trim() && (
              <div className="flex flex-col gap-2">
                <Input
                  label={t('materialTranslation.nameEn')}
                  value={en}
                  onChange={(e) => setEn(e.target.value)}
                />
                <Input
                  label={t('materialTranslation.nameEs')}
                  value={es}
                  onChange={(e) => setEs(e.target.value)}
                />
                {suggestError && (
                  <p role="alert" className="text-xs text-red-700">
                    {suggestError}
                  </p>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  disabled={suggesting}
                  onClick={() => void suggest()}
                >
                  {suggesting ? (
                    <span className="flex items-center gap-2">
                      <Spinner /> {t('materialTranslation.suggesting')}
                    </span>
                  ) : (
                    t('materialTranslation.suggest')
                  )}
                </Button>
              </div>
            )}
            <Input
              label={t('insumosModal.unidade')}
              value={unitOfMeasure}
              onChange={(e) => setUnitOfMeasure(e.target.value)}
            />
            <Input
              label={t('insumoWeight.label', { unit: weightUnit })}
              inputMode="decimal"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              error={weightInvalid ? t('insumoWeight.invalid') : undefined}
            />
            <Input
              label={t('insumoArea.label', { unit: areaUnit })}
              inputMode="decimal"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              error={areaInvalid ? t('insumoArea.invalid') : undefined}
            />
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="mb-1 text-sm font-medium text-ink">
                {t('insumoDimensions.legend', { unit: lengthUnit })}
              </legend>
              {DIMENSION_KEYS.map((k) => (
                <Input
                  key={k}
                  label={t(`insumoDimensions.${k}`)}
                  inputMode="decimal"
                  value={dims[k]}
                  onChange={(e) => setDims((prev) => ({ ...prev, [k]: e.target.value }))}
                />
              ))}
            </fieldset>
            {dimsInvalid && (
              <p role="alert" className="text-sm text-status-atrasado">
                {t('insumoDimensions.invalid')}
              </p>
            )}
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={handleCreate}
                disabled={
                  !materialId ||
                  !code.trim() ||
                  weightInvalid ||
                  dimsInvalid ||
                  areaInvalid ||
                  isCreating
                }
              >
                {editing
                  ? t('insumosModal.salvarAlteracoes')
                  : t('insumosModal.adicionarInsumo')}
              </Button>
              <Button type="button" variant="ghost" onClick={closeNewForm}>
                {t('insumosModal.cancelar')}
              </Button>
            </div>
          </div>
        )}

        {selectedIds.length > 0 && (
          <Button variant="secondary" onClick={() => setTranslateOpen(true)}>
            {t('insumoTranslation.translateSelected', { count: selectedIds.length })}
          </Button>
        )}
        {translateOpen && (
          <TranslateMaterialsModal
            isOpen
            items={variants
              .filter((v) => selectedIds.includes(v.id) && v.description)
              .map((v) => ({ id: v.id, name: v.description as string }))}
            onClose={() => setTranslateOpen(false)}
            onSuggest={onSuggestTranslations}
            onConfirm={async (rows) => {
              await onSaveTranslations(rows)
              setSelectedIds([])
            }}
          />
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
                <input
                  type="checkbox"
                  aria-label={t('insumoTranslation.selectInsumo', {
                    name: variantLabel(variant, (name) => name),
                  })}
                  disabled={!variant.description}
                  checked={selectedIds.includes(variant.id)}
                  onChange={(e) =>
                    setSelectedIds((current) =>
                      e.target.checked
                        ? [...current, variant.id]
                        : current.filter((id) => id !== variant.id),
                    )
                  }
                />
                <span className="flex-1 text-sm text-ink">
                  {variantLabel(variant, displayName.material, displayName.description)}
                  {formatDimensions(variant, dimensionLabels, locale) && (
                    <span className="ml-2 text-xs text-ink-muted">
                      {formatDimensions(variant, dimensionLabels, locale)}
                    </span>
                  )}
                  {variant.area_m2 != null && (
                    <span className="ml-2 text-xs text-ink-muted">
                      {t('insumoArea.inline', {
                        area: formatArea(variant.area_m2, locale),
                      })}
                    </span>
                  )}
                  {variant.weight_kg != null && (
                    <span className="ml-2 text-xs text-ink-muted">
                      {t('insumoWeight.inline', {
                        weight: formatWeight(variant.weight_kg, locale),
                      })}
                    </span>
                  )}
                </span>
                {variant.translate_enabled &&
                  isTranslationStale({
                    name: variant.description ?? '',
                    translate_enabled: variant.translate_enabled,
                    name_i18n_source: variant.description_i18n_source,
                  }) && (
                    <span className="shrink-0 text-xs text-amber-700">
                      {t('insumoTranslation.stale')}
                    </span>
                  )}
                <button
                  type="button"
                  aria-label={t('insumosModal.editItem', {
                    name: variantLabel(
                      variant,
                      displayName.material,
                      displayName.description,
                    ),
                  })}
                  onClick={() => openEditForm(variant)}
                  className="shrink-0 text-ink-muted hover:text-ink"
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t('insumosModal.deleteItem', {
                    name: variantLabel(
                      variant,
                      displayName.material,
                      displayName.description,
                    ),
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
