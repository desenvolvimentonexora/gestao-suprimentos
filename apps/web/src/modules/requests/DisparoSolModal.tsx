import { useDisplayNames } from '../../core/materials'
import { getActiveLocale } from '../../lib/formatters'
import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { Button, Input, Modal } from '../../components'
import type { DispatchDetailsValues } from './api'
import { formatRequestNumber } from './formatRequestNumber'
import { groupMaterialsByCategory } from './groupMaterialsByCategory'
import type { MaterialWithSupplierCount, RequestRow } from './types'
import { useTranslation } from 'react-i18next'
import { getTenantDefaultLocale, i18n } from '../../core/i18n'

/** Descrição do insumo (a variante específica); cai pro nome do material (a categoria) só quando não há descrição cadastrada. */
function materialLabel(
  material: MaterialWithSupplierCount,
  displayMaterial: (name: string) => string = (name) => name,
  displayDescription: (text: string) => string = (text) => text,
): string {
  return material.description
    ? displayDescription(material.description)
    : displayMaterial(material.name)
}

interface MaterialNameGroup {
  materialName: string
  variants: MaterialWithSupplierCount[]
}

// Dentro de uma categoria, materiais com o mesmo nome genérico (ex.:
// "Abraçadeira Tipo U") são variantes de um só material — agrupar por nome
// deixa claro, ao abrir a categoria, quais variantes existem de cada um, em
// vez de uma lista só com tudo misturado.
function groupByMaterialName(
  materials: MaterialWithSupplierCount[],
): MaterialNameGroup[] {
  const groups = new Map<string, MaterialWithSupplierCount[]>()
  for (const material of materials) {
    const list = groups.get(material.name) ?? []
    list.push(material)
    groups.set(material.name, list)
  }
  return [...groups.entries()]
    .map(([materialName, variants]) => ({ materialName, variants }))
    .sort((a, b) => a.materialName.localeCompare(b.materialName, getActiveLocale()))
}

export interface DisparoSolModalProps {
  isOpen: boolean
  onClose: () => void
  request: RequestRow
  materials: MaterialWithSupplierCount[]
  onSubmit: (values: DispatchDetailsValues) => void
  isSubmitting: boolean
}

export function DisparoSolModal({
  isOpen,
  onClose,
  request,
  materials,
  onSubmit,
  isSubmitting,
}: DisparoSolModalProps) {
  const { t } = useTranslation('requests')
  const displayName = useDisplayNames()
  const [subjectCategory, setSubjectCategory] = useState(request.subjectCategory ?? '')
  const [notes, setNotes] = useState(request.notes ?? '')
  const [materialSearch, setMaterialSearch] = useState('')
  const [selectedMaterialIds, setSelectedMaterialIds] = useState(
    () => new Set(request.items.map((item) => item.materialId)),
  )

  const label = formatRequestNumber(request.externalRef, request.sequenceNumber)

  const normalizedSearch = materialSearch.trim().toLowerCase()
  const filteredMaterials = normalizedSearch
    ? materials.filter(
        (material) =>
          material.name.toLowerCase().includes(normalizedSearch) ||
          materialLabel(material).toLowerCase().includes(normalizedSearch),
      )
    : materials
  const groups = groupMaterialsByCategory(filteredMaterials)

  function toggleMaterial(materialId: string) {
    setSelectedMaterialIds((current) => {
      const next = new Set(current)
      if (next.has(materialId)) next.delete(materialId)
      else next.add(materialId)
      return next
    })
  }

  const selectedMaterialLabels = materials
    .filter((material) => selectedMaterialIds.has(material.id))
    // E-mail ao fornecedor: nome canônico, sem tradução de exibição.
    .map((material) => materialLabel(material))

  // O e-mail é modelo para fornecedores: usa o idioma padrão do tenant.
  const tt = i18n.getFixedT(getTenantDefaultLocale(), 'requests')
  const subject = tt('disparoSolModal.dispatch', { label })
  const bodyLines = [
    tt('disparoSolModal.bodyUnit', { unit: request.unitName }),
    subjectCategory
      ? tt('disparoSolModal.bodyCategory', { category: subjectCategory })
      : null,
    selectedMaterialLabels.length > 0
      ? tt('disparoSolModal.bodySupplies', { list: selectedMaterialLabels.join(', ') })
      : null,
    notes ? tt('disparoSolModal.bodyNotes', { notes }) : null,
  ].filter(Boolean)
  const mailtoHref = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`

  function handleDispatchClick() {
    onSubmit({ unitId: request.unitId, subjectCategory, notes })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('disparoSolModal.dispatch', { label })}
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm text-ink-muted">
          {request.unitName} · {request.items.length}{' '}
          {request.items.length === 1 ? 'item' : 'itens'}
        </p>

        <div className="flex items-center gap-2 rounded border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          <MapPin size={16} className="shrink-0 text-green-600" aria-hidden="true" />
          <span>
            {t('disparoSolModal.obraDetectada')}{' '}
            <span className="font-semibold">{request.unitName}</span>
          </span>
        </div>

        <Input
          label={t('disparoSolModal.categoriaDoMaterialAssunto')}
          value={subjectCategory}
          onChange={(e) => setSubjectCategory(e.target.value)}
        />

        <div className="flex flex-col gap-2 border-t border-line pt-3">
          <span className="text-sm font-medium text-ink">
            {t('disparoSolModal.insumosRelacionadosAEstaSol')}{' '}
            <span className="text-accent">*</span>
          </span>
          <p className="text-xs text-ink-muted">
            {t('disparoSolModal.selecioneOsInsumosDaAgenda')}
          </p>
          <input
            type="search"
            placeholder={t('disparoSolModal.buscarInsumo')}
            value={materialSearch}
            onChange={(e) => setMaterialSearch(e.target.value)}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <div className="flex max-h-52 flex-col gap-3 overflow-y-auto">
            {groups.map((group) => (
              <div key={group.categoryId} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 rounded bg-bg px-2 py-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink">
                    {displayName.category(group.categoryName)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {t('disparoSolModal.suppliersRegistered', {
                      count: group.supplierCount,
                    })}
                  </span>
                </div>
                {groupByMaterialName(group.materials).map((materialGroup) => (
                  <div
                    key={materialGroup.materialName}
                    className="flex flex-col gap-1 pl-2"
                  >
                    {materialGroup.variants.length > 1 && (
                      <span className="text-xs font-medium text-ink-muted">
                        {displayName.material(materialGroup.materialName)}
                      </span>
                    )}
                    {materialGroup.variants.map((material) => (
                      <label
                        key={material.id}
                        className="flex items-center justify-between gap-2 pl-2 text-sm text-ink"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedMaterialIds.has(material.id)}
                            onChange={() => toggleMaterial(material.id)}
                          />
                          {material.code
                            ? `${material.code} · ${materialLabel(material, displayName.material, displayName.description)}`
                            : materialLabel(
                                material,
                                displayName.material,
                                displayName.description,
                              )}
                        </span>
                        <span className="text-xs text-ink-muted">
                          {material.supplierCount}{' '}
                          {material.supplierCount === 1 ? 'fornecedor' : 'fornecedores'}
                        </span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-line pt-3">
          <label htmlFor="dispatch-notes" className="text-sm font-medium text-ink">
            {t('disparoSolModal.observacao')}
          </label>
          <textarea
            id="dispatch-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <p className="text-xs text-ink-muted">
            {t('disparoSolModal.ficamRegistradasAteASol')}
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('disparoSolModal.cancelar')}
          </Button>
          <a
            href={mailtoHref}
            onClick={handleDispatchClick}
            aria-disabled={isSubmitting}
            className="rounded bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            {t('disparoSolModal.abrirGmailEMarcarComo')}
          </a>
        </div>
      </div>
    </Modal>
  )
}
