import { i18n, useLocale } from '../../core/i18n'
import { getDisplayName } from '../../lib/displayName'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  saveMaterialTranslations,
  saveVariantTranslations,
  translateMaterials,
} from './api'
import { Button, Toast, type ToastVariant } from '../../components'
import { useSettings, useVocabulary } from '../../core/config'
import { CategoryColumn } from './CategoryColumn'
import { CnpjLookupBlock } from './CnpjLookupBlock'
import { InsumosModal } from './InsumosModal'
import { MaterialColumn } from './MaterialColumn'
import { MoveSupplierMaterialContainer } from './MoveSupplierMaterialContainer'
import { SimilarSuppliersContainer } from './SimilarSuppliersContainer'
import { SupplierColumn } from './SupplierColumn'
import type { SupplierPopupKind } from './SupplierCard'
import { SupplierPopups, type ActivePopup } from './popups/SupplierPopups'
import { QuoteRequestModal } from './popups/QuoteRequestModal'
import { SupplierFormContainer, type SupplierFormState } from './SupplierFormContainer'
import { ReportModal } from './ReportModal'
import {
  useCategories,
  useCreateMaterial,
  useCreateMaterialVariant,
  useUpdateMaterialVariant,
  useDeleteMaterial,
  useDeleteMaterialVariant,
  useDeleteSupplier,
  useFavoriteSupplierIds,
  useMaterials,
  useMaterialVariants,
  useSupplierEmailsByMaterial,
  useSupplierReport,
  useSuppliersByMaterial,
  useToggleFavoriteSupplier,
  useUnits,
  useUpdateMaterial,
} from './queries'
import { useTranslation } from 'react-i18next'

const PAGE_SIZE = 20

function errorMessage(error: unknown): string | null {
  if (!error) return null
  return error instanceof Error
    ? error.message
    : i18n.t('shared.genericActionError', { ns: 'suppliers' })
}

export interface AgendaFornecedoresPageProps {
  tenantId: string
  userId: string
}

export function AgendaFornecedoresPage({
  tenantId,
  userId,
}: AgendaFornecedoresPageProps) {
  const { t } = useTranslation('suppliers')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null)
  const [materialSearch, setMaterialSearch] = useState('')
  const [showNewMaterialForm, setShowNewMaterialForm] = useState(false)
  const [supplierSearch, setSupplierSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [activePopup, setActivePopup] = useState<ActivePopup | null>(null)
  const [quoteRequestOpen, setQuoteRequestOpen] = useState(false)
  const [formState, setFormState] = useState<SupplierFormState | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [similarSuppliersFor, setSimilarSuppliersFor] = useState<string | null>(null)
  const [manualCnpjSearch, setManualCnpjSearch] = useState<string | null>(null)
  const [movingSupplierId, setMovingSupplierId] = useState<string | null>(null)
  const [insumosOpen, setInsumosOpen] = useState(false)
  const [toast, setToast] = useState<{ variant: ToastVariant; message: string } | null>(
    null,
  )

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  const settingsQuery = useSettings(tenantId)
  const vocabulary = useVocabulary(settingsQuery.data?.vocabulary)
  const supplierLabel = vocabulary.supplier
  const materialLabel = vocabulary.material.toLowerCase()

  const categoriesQuery = useCategories()
  const materialsQuery = useMaterials()
  const materialVariantsQuery = useMaterialVariants()
  const queryClient = useQueryClient()
  const locale = useLocale()
  const createMaterial = useCreateMaterial(tenantId)
  const createMaterialVariant = useCreateMaterialVariant(tenantId)
  const deleteMaterialVariant = useDeleteMaterialVariant()
  const updateMaterialVariant = useUpdateMaterialVariant()
  const updateMaterial = useUpdateMaterial()
  const deleteMaterial = useDeleteMaterial()
  const deleteSupplier = useDeleteSupplier()
  const toggleFavorite = useToggleFavoriteSupplier(tenantId, userId)

  const selectedMaterial =
    materialsQuery.data?.find((m) => m.id === selectedMaterialId) ?? null

  const suppliersQuery = useSuppliersByMaterial(selectedMaterialId, {
    search: supplierSearch,
    type: typeFilter,
    page,
    pageSize: PAGE_SIZE,
  })

  const supplierRows = suppliersQuery.data?.rows ?? []
  const favoriteIds = useFavoriteSupplierIds(supplierRows.map((s) => s.id))

  const reportQuery = useSupplierReport(reportOpen)
  const unitsQuery = useUnits()
  const supplierEmailsQuery = useSupplierEmailsByMaterial(
    selectedMaterialId,
    quoteRequestOpen,
  )

  function selectMaterial(materialId: string) {
    setSelectedMaterialId(materialId)
    setPage(0)
  }

  return (
    <div className="min-h-screen bg-bg">
      {toast && (
        <div className="fixed right-4 top-4 z-[60] w-full max-w-sm">
          <Toast
            variant={toast.variant}
            message={toast.message}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      <div className="bg-gradient-to-b from-primary-dark to-primary px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-2xl font-semibold text-on-primary">
            {t('agendaFornecedoresPage.agendaDeFornecedores')}
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl pl-4 pr-6 py-8">
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-4">
          <Button onClick={() => setShowNewMaterialForm(true)}>
            {t('agendaFornecedoresPage.novo')}
          </Button>
          <input
            type="search"
            placeholder={t('agendaPage.searchMaterial', {
              label: materialLabel,
            })}
            value={materialSearch}
            onChange={(e) => setMaterialSearch(e.target.value)}
            className="min-w-[140px] flex-1 rounded border border-line bg-bg px-3 py-2 text-sm text-ink"
          />
          <input
            type="search"
            placeholder={t('agendaFornecedoresPage.buscarFornecedor')}
            value={supplierSearch}
            onChange={(e) => {
              setSupplierSearch(e.target.value)
              setPage(0)
            }}
            className="min-w-[140px] flex-1 rounded border border-line bg-bg px-3 py-2 text-sm text-ink"
          />
          <Button variant="secondary" onClick={() => setInsumosOpen(true)}>
            {t('agendaFornecedoresPage.insumos')}
          </Button>
        </div>
        <div className="grid grid-cols-1 items-start gap-6 lg:h-[calc(100vh-14rem)] lg:grid-cols-[200px_320px_1fr]">
          <div className="flex flex-col lg:h-full">
            <div className="lg:flex-1 lg:overflow-y-auto">
              <CategoryColumn
                categories={categoriesQuery.data ?? []}
                selectedCategoryId={selectedCategoryId}
                onSelect={setSelectedCategoryId}
              />
            </div>
            <CnpjLookupBlock onSearch={(cnpj) => setManualCnpjSearch(cnpj)} />
          </div>

          <div className="lg:h-full lg:overflow-y-auto">
            <MaterialColumn
              materials={materialsQuery.data ?? []}
              categories={categoriesQuery.data ?? []}
              selectedCategoryId={selectedCategoryId}
              selectedMaterialId={selectedMaterialId}
              onSelectMaterial={selectMaterial}
              onCreateMaterial={(values) => createMaterial.mutate(values)}
              onUpdateMaterial={(materialId, values) =>
                updateMaterial.mutate({ materialId, values })
              }
              onSuggestTranslations={translateMaterials}
              onSaveTranslations={async (rows) => {
                await saveMaterialTranslations(rows)
                await queryClient.invalidateQueries({ queryKey: ['materials'] })
              }}
              onDeleteMaterial={(materialId) => deleteMaterial.mutate(materialId)}
              materialSearch={materialSearch}
              showNewForm={showNewMaterialForm}
              onCloseNewForm={() => setShowNewMaterialForm(false)}
              onOpenReport={() => setReportOpen(true)}
            />
          </div>

          <div className="lg:h-full lg:overflow-y-auto">
            <SupplierColumn
              materialName={
                selectedMaterial ? getDisplayName(selectedMaterial, locale) : null
              }
              supplierLabel={supplierLabel}
              suppliers={supplierRows}
              totalCount={suppliersQuery.data?.total ?? 0}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              search={supplierSearch}
              onSearchChange={(value) => {
                setSupplierSearch(value)
                setPage(0)
              }}
              typeFilter={typeFilter}
              onTypeFilterChange={(value) => {
                setTypeFilter(value)
                setPage(0)
              }}
              availableTypes={[]}
              onRequestQuote={() => setQuoteRequestOpen(true)}
              onAddSupplier={() => setFormState({ mode: 'create' })}
              favoriteIds={favoriteIds.data ?? new Set()}
              onToggleFavorite={(supplierId) =>
                toggleFavorite.mutate({
                  supplierId,
                  favorite: !favoriteIds.data?.has(supplierId),
                })
              }
              onOpenPopup={(kind: SupplierPopupKind, supplierId) =>
                setActivePopup({ kind, supplierId })
              }
              onEditSupplier={(supplierId) => setFormState({ mode: 'edit', supplierId })}
              onDeleteSupplier={(supplierId) => deleteSupplier.mutate(supplierId)}
              onFindSimilarSuppliers={(supplierId) => setSimilarSuppliersFor(supplierId)}
              onMoveToOtherMaterial={(supplierId) => setMovingSupplierId(supplierId)}
            />
          </div>
        </div>
      </div>

      <SupplierPopups
        tenantId={tenantId}
        activePopup={activePopup}
        onClose={() => setActivePopup(null)}
        allMaterials={materialsQuery.data ?? []}
        allMaterialVariants={materialVariantsQuery.data ?? []}
        onCreateMaterialVariant={(materialId, code, description, unitOfMeasure) =>
          createMaterialVariant.mutateAsync({
            materialId,
            code,
            description,
            unitOfMeasure,
          })
        }
      />

      <QuoteRequestModal
        isOpen={quoteRequestOpen}
        onClose={() => setQuoteRequestOpen(false)}
        materialName={selectedMaterial?.name ?? ''}
        suppliersWithEmail={supplierEmailsQuery.data ?? []}
        units={unitsQuery.data ?? []}
      />

      <SupplierFormContainer
        tenantId={tenantId}
        state={formState}
        onClose={() => setFormState(null)}
        allMaterialVariants={materialVariantsQuery.data ?? []}
      />

      <SimilarSuppliersContainer
        key={similarSuppliersFor ?? manualCnpjSearch ?? 'closed'}
        supplierId={similarSuppliersFor}
        manualCnpj={manualCnpjSearch}
        onClose={() => {
          setSimilarSuppliersFor(null)
          setManualCnpjSearch(null)
        }}
        onRegisterCandidate={(prefill) => {
          setSimilarSuppliersFor(null)
          setManualCnpjSearch(null)
          setFormState({ mode: 'create', prefill })
        }}
      />

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        rows={reportQuery.data ?? []}
      />

      <InsumosModal
        isOpen={insumosOpen}
        onClose={() => setInsumosOpen(false)}
        materials={materialsQuery.data ?? []}
        variants={materialVariantsQuery.data ?? []}
        onCreateVariant={(
          materialId,
          code,
          description,
          unitOfMeasure,
          translation,
          weightKg,
          dimensions,
          areaM2,
        ) =>
          createMaterialVariant.mutate({
            materialId,
            code,
            description,
            unitOfMeasure,
            translation,
            weightKg,
            dimensions,
            areaM2,
          })
        }
        onSuggestTranslations={translateMaterials}
        onSaveTranslations={async (rows) => {
          await saveVariantTranslations(rows)
          await queryClient.invalidateQueries({ queryKey: ['material-variants'] })
          await queryClient.invalidateQueries({ queryKey: ['materials'] })
        }}
        onUpdateVariant={(id, input) =>
          updateMaterialVariant.mutate(
            { id, input },
            {
              onError: (error) =>
                setToast({ variant: 'error', message: errorMessage(error) ?? '' }),
            },
          )
        }
        isCreating={createMaterialVariant.isPending || updateMaterialVariant.isPending}
        onDeleteVariant={(variantId) =>
          deleteMaterialVariant.mutate(variantId, {
            onError: (error) =>
              setToast({ variant: 'error', message: errorMessage(error) ?? '' }),
          })
        }
        isDeleting={deleteMaterialVariant.isPending}
      />

      <MoveSupplierMaterialContainer
        tenantId={tenantId}
        supplierId={movingSupplierId}
        currentMaterialId={selectedMaterialId}
        currentMaterialName={selectedMaterial?.name ?? null}
        categories={categoriesQuery.data ?? []}
        materials={materialsQuery.data ?? []}
        materialVariants={materialVariantsQuery.data ?? []}
        onClose={() => setMovingSupplierId(null)}
      />
    </div>
  )
}
