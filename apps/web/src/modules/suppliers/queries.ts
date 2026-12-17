import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { Dimensions } from '../../lib/length'
import {
  createMaterial,
  createMaterialVariant,
  updateMaterialVariant,
  createSupplier,
  deleteMaterial,
  deleteMaterialVariant,
  deleteSupplier,
  discoverSimilarSuppliers,
  fetchCategories,
  fetchFavoriteSupplierIds,
  fetchMaterials,
  fetchMaterialVariants,
  fetchSupplierCnpjs,
  fetchSupplierDetail,
  fetchSupplierEmailsByMaterial,
  fetchSupplierReport,
  fetchSuppliersByMaterial,
  fetchUnits,
  lookupSupplierContact,
  resolveSupplierCnae,
  setFavoriteSupplier,
  updateMaterial,
  updateSupplier,
} from './api'
import type { SupplierFormValues } from './SupplierFormModal'
import type { SupplierFilter } from './api'
import type { MaterialFormValues, VariantUpdateInput } from './types'

export function useCategories() {
  return useQuery({ queryKey: ['supply-categories'], queryFn: fetchCategories })
}

export function useMaterials() {
  return useQuery({ queryKey: ['materials'], queryFn: fetchMaterials })
}

export function useMaterialVariants() {
  return useQuery({ queryKey: ['material-variants'], queryFn: fetchMaterialVariants })
}

export function useUpdateMaterialVariant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VariantUpdateInput }) =>
      updateMaterialVariant(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-variants'] })
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useCreateMaterialVariant(tenantId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      materialId,
      code,
      description,
      unitOfMeasure,
      translation,
      weightKg,
      dimensions,
      areaM2,
    }: {
      materialId: string
      code: string
      description: string
      unitOfMeasure: string
      translation?: { en: string; es: string }
      weightKg?: number | null
      dimensions?: Dimensions
      areaM2?: number | null
    }) =>
      createMaterialVariant(
        tenantId,
        materialId,
        code,
        description,
        unitOfMeasure,
        translation,
        weightKg,
        dimensions,
        areaM2,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-variants'] })
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useDeleteMaterialVariant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (variantId: string) => deleteMaterialVariant(variantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-variants'] })
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useSuppliersByMaterial(
  materialId: string | null,
  filter: SupplierFilter,
) {
  return useQuery({
    queryKey: ['suppliers-by-material', materialId, filter],
    queryFn: () => fetchSuppliersByMaterial(materialId!, filter),
    enabled: Boolean(materialId),
    placeholderData: keepPreviousData,
  })
}

export function useSupplierReport(enabled: boolean) {
  return useQuery({
    queryKey: ['supplier-report'],
    queryFn: fetchSupplierReport,
    enabled,
  })
}

export function useUnits() {
  return useQuery({ queryKey: ['units'], queryFn: fetchUnits })
}

export function useSupplierEmailsByMaterial(materialId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ['supplier-emails', materialId],
    queryFn: () => fetchSupplierEmailsByMaterial(materialId!),
    enabled: enabled && Boolean(materialId),
  })
}

export function useSupplierDetail(supplierId: string | null) {
  return useQuery({
    queryKey: ['supplier-detail', supplierId],
    queryFn: () => fetchSupplierDetail(supplierId!),
    enabled: Boolean(supplierId),
  })
}

export function useCreateSupplier(tenantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: SupplierFormValues) => createSupplier(tenantId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers-by-material'] })
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useUpdateSupplier(tenantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      supplierId,
      values,
    }: {
      supplierId: string
      values: SupplierFormValues
    }) => updateSupplier(tenantId, supplierId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers-by-material'] })
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useCreateMaterial(tenantId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: MaterialFormValues) => createMaterial(tenantId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useUpdateMaterial() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      materialId,
      values,
    }: {
      materialId: string
      values: MaterialFormValues
    }) => updateMaterial(materialId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useDeleteMaterial() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (materialId: string) => deleteMaterial(materialId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (supplierId: string) => deleteSupplier(supplierId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers-by-material'] })
    },
  })
}

export function useFavoriteSupplierIds(supplierIds: string[]) {
  return useQuery({
    queryKey: ['supplier-favorites', supplierIds],
    queryFn: () => fetchFavoriteSupplierIds(supplierIds),
    enabled: supplierIds.length > 0,
  })
}

export function useToggleFavoriteSupplier(tenantId: string, userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplierId, favorite }: { supplierId: string; favorite: boolean }) =>
      setFavoriteSupplier(tenantId, userId, supplierId, favorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplier-favorites'] })
    },
  })
}

export function useSupplierCnpjs(supplierId: string | null) {
  return useQuery({
    queryKey: ['supplier-cnpjs', supplierId],
    queryFn: () => fetchSupplierCnpjs(supplierId!),
    enabled: Boolean(supplierId),
  })
}

export function useResolveSupplierCnae() {
  return useMutation({ mutationFn: (cnpj: string) => resolveSupplierCnae(cnpj) })
}

export function useDiscoverSimilarSuppliers() {
  return useMutation({
    mutationFn: ({ cnae, uf }: { cnae: string; uf: string }) =>
      discoverSimilarSuppliers(cnae, uf),
  })
}

export function useLookupSupplierContact() {
  return useMutation({ mutationFn: (cnpj: string) => lookupSupplierContact(cnpj) })
}
