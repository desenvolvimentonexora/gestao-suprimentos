import { supabase } from '../../lib/supabase'
import type { Dimensions } from '../../lib/length'
import type { SupplierFormValues } from './SupplierFormModal'
import type { VariantUpdateInput } from './types'
import type {
  CategoryRow,
  CompanyCandidate,
  MaterialFormValues,
  MaterialTranslationSuggestion,
  ContactInfo,
  MaterialRow,
  MaterialVariantRow,
  ResolvedCnae,
  SupplierReportRow,
  SupplierRow,
} from './types'

// supabase.functions.invoke devolve um FunctionsHttpError genérico quando o
// status não é 2xx, sem expor a mensagem que a Edge Function escreveu no
// corpo — extrai essa mensagem pra manter os erros claros pro comprador
// (seção 8 do CLAUDE.md), em vez do texto genérico do supabase-js.
async function edgeFunctionErrorMessage(error: unknown): Promise<string> {
  if (error && typeof error === 'object' && 'context' in error) {
    try {
      const body = await (error as { context: Response }).context.json()
      if (typeof body?.error === 'string') return body.error
    } catch {
      // resposta sem corpo JSON — cai pra mensagem genérica abaixo
    }
  }
  return error instanceof Error ? error.message : 'Erro desconhecido.'
}

export async function fetchCategories(): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from('supply_categories')
    .select('id, name, slug, icon, name_i18n')
    .is('deleted_at', null)
    .order('name')

  if (error) throw error
  return data.map((row) => ({
    ...row,
    name_i18n: row.name_i18n as Record<string, string> | null,
  }))
}

export async function fetchMaterials(): Promise<MaterialRow[]> {
  const { data, error } = await supabase
    .from('materials')
    .select(
      'id, name, category_id, icon, translate_enabled, name_i18n, name_i18n_source, material_variants(supplier_materials(count))',
    )
    .is('deleted_at', null)
    .order('name')

  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    translate_enabled: row.translate_enabled,
    name_i18n: row.name_i18n as Record<string, string> | null,
    name_i18n_source: row.name_i18n_source,
    categoryId: row.category_id,
    icon: row.icon,
    supplierCount: row.material_variants.reduce(
      (total, variant) => total + (variant.supplier_materials[0]?.count ?? 0),
      0,
    ),
  }))
}

// Colunas de tradução do material. `name` continua canônico (importação de SOL,
// casamento de PC do ERP); a tradução só serve para exibição.
function translationColumns(values: MaterialFormValues) {
  const translation = values.translation
  if (!translation) return {}
  if (!translation.enabled) return { translate_enabled: false }
  const nameI18n = { en: translation.en.trim(), es: translation.es.trim() }
  return {
    translate_enabled: true,
    name_i18n: nameI18n,
    // Sem mexer na tradução, a base antiga permanece e a tradução segue marcada como desatualizada.
    ...(translation.keepSource ? {} : { name_i18n_source: values.name }),
  }
}

export async function translateMaterials(
  items: { id: string; name: string }[],
): Promise<MaterialTranslationSuggestion[]> {
  const { data, error } = await supabase.functions.invoke('translate-material', {
    body: { items },
  })
  if (error) throw new Error(await edgeFunctionErrorMessage(error))
  return (data as { results: MaterialTranslationSuggestion[] }).results
}

export async function saveMaterialTranslations(
  rows: { id: string; name: string; en: string; es: string }[],
): Promise<void> {
  for (const row of rows) {
    const { error } = await supabase
      .from('materials')
      .update({
        translate_enabled: true,
        name_i18n: { en: row.en, es: row.es },
        name_i18n_source: row.name,
      })
      .eq('id', row.id)
    if (error) throw error
  }
}

export async function updateMaterial(
  materialId: string,
  values: MaterialFormValues,
): Promise<void> {
  const { error } = await supabase
    .from('materials')
    .update({
      name: values.name,
      category_id: values.categoryId,
      icon: values.icon,
      ...translationColumns(values),
    })
    .eq('id', materialId)
  if (error) throw error
}

export async function fetchMaterialVariants(): Promise<MaterialVariantRow[]> {
  const { data, error } = await supabase
    .from('material_variants')
    .select(
      'id, material_id, code, description, unit_of_measure, translate_enabled, description_i18n, description_i18n_source, weight_kg, area_m2, length_mm, width_mm, height_mm, diameter_mm, materials(name)',
    )
    .is('deleted_at', null)
    .order('code')

  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    materialId: row.material_id,
    materialName: row.materials?.name ?? '',
    code: row.code,
    description: row.description,
    unitOfMeasure: row.unit_of_measure,
    translate_enabled: row.translate_enabled,
    description_i18n: row.description_i18n as Record<string, string> | null,
    description_i18n_source: row.description_i18n_source,
    weight_kg: row.weight_kg,
    area_m2: row.area_m2,
    length_mm: row.length_mm,
    width_mm: row.width_mm,
    height_mm: row.height_mm,
    diameter_mm: row.diameter_mm,
  }))
}

// Tradução do insumo: a descrição continua canônica; en/es são só exibição.
export async function saveVariantTranslations(
  rows: { id: string; name: string; en: string; es: string }[],
): Promise<void> {
  for (const row of rows) {
    const { error } = await supabase
      .from('material_variants')
      .update({
        translate_enabled: true,
        description_i18n: { en: row.en, es: row.es },
        description_i18n_source: row.name,
      })
      .eq('id', row.id)
    if (error) throw error
  }
}

export async function updateMaterialVariant(
  id: string,
  input: VariantUpdateInput,
): Promise<void> {
  const description = input.description.trim()
  const { error } = await supabase
    .from('material_variants')
    .update({
      material_id: input.materialId,
      code: input.code.trim() || null,
      description: description || null,
      unit_of_measure: input.unitOfMeasure.trim() || null,
      weight_kg: input.weightKg,
      area_m2: input.areaM2,
      length_mm: input.dimensions.length_mm ?? null,
      width_mm: input.dimensions.width_mm ?? null,
      height_mm: input.dimensions.height_mm ?? null,
      diameter_mm: input.dimensions.diameter_mm ?? null,
      ...(input.translation && description
        ? {
            translate_enabled: true,
            description_i18n: {
              en: input.translation.en.trim(),
              es: input.translation.es.trim(),
            },
            description_i18n_source: description,
          }
        : { translate_enabled: false }),
    })
    .eq('id', id)
  if (error) throw error
}

export async function createMaterialVariant(
  tenantId: string,
  materialId: string,
  code: string,
  description: string,
  unitOfMeasure: string,
  translation?: { en: string; es: string },
  weightKg?: number | null,
  dimensions?: Dimensions,
  areaM2?: number | null,
): Promise<MaterialVariantRow> {
  const { data, error } = await supabase
    .from('material_variants')
    .insert({
      tenant_id: tenantId,
      material_id: materialId,
      code: code || null,
      description: description || null,
      unit_of_measure: unitOfMeasure || null,
      weight_kg: weightKg ?? null,
      area_m2: areaM2 ?? null,
      length_mm: dimensions?.length_mm ?? null,
      width_mm: dimensions?.width_mm ?? null,
      height_mm: dimensions?.height_mm ?? null,
      diameter_mm: dimensions?.diameter_mm ?? null,
      ...(translation && description
        ? {
            translate_enabled: true,
            description_i18n: { en: translation.en.trim(), es: translation.es.trim() },
            description_i18n_source: description,
          }
        : {}),
    })
    .select('id, material_id, code, description, unit_of_measure, materials(name)')
    .single()

  if (error) throw error

  return {
    id: data.id,
    materialId: data.material_id,
    materialName: data.materials?.name ?? '',
    code: data.code,
    description: data.description,
    unitOfMeasure: data.unit_of_measure,
  }
}

// Insumo (variante) não pode ser excluído se ainda estiver referenciado por
// uma SOL em aberto (request_items, soft delete próprio) ou por um pedido de
// compra (order_items, nunca excluído) — regra de negócio checada aqui antes
// do soft delete pra não deixar pedidos/SOLs antigos com um insumo "órfão".
export async function deleteMaterialVariant(variantId: string): Promise<void> {
  const { count: requestItemsCount, error: requestItemsError } = await supabase
    .from('request_items')
    .select('id', { count: 'exact', head: true })
    .eq('material_variant_id', variantId)
    .is('deleted_at', null)
  if (requestItemsError) throw requestItemsError
  if ((requestItemsCount ?? 0) > 0) {
    throw new Error('Este insumo está em uma SOL em aberto e não pode ser excluído.')
  }

  const { count: orderItemsCount, error: orderItemsError } = await supabase
    .from('order_items')
    .select('id', { count: 'exact', head: true })
    .eq('material_variant_id', variantId)
  if (orderItemsError) throw orderItemsError
  if ((orderItemsCount ?? 0) > 0) {
    throw new Error('Este insumo está em um pedido de compra e não pode ser excluído.')
  }

  const { error } = await supabase
    .from('material_variants')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', variantId)
  if (error) throw error
}

export interface SupplierFilter {
  search: string
  type: string | null
  page: number
  pageSize: number
}

export interface SupplierPage {
  rows: SupplierRow[]
  total: number
}

/** IDs dos fornecedores que trabalham com qualquer variante de um material (ex.: qualquer código de "Aço"). */
async function fetchSupplierIdsByMaterial(materialId: string): Promise<string[]> {
  const { data: variantRows, error: variantsError } = await supabase
    .from('material_variants')
    .select('id')
    .eq('material_id', materialId)
    .is('deleted_at', null)
  if (variantsError) throw variantsError
  const variantIds = variantRows.map((row) => row.id)
  if (variantIds.length === 0) return []

  const { data: linkRows, error: linksError } = await supabase
    .from('supplier_materials')
    .select('supplier_id')
    .in('material_variant_id', variantIds)
  if (linksError) throw linksError
  return [...new Set(linkRows.map((row) => row.supplier_id))]
}

export async function fetchSuppliersByMaterial(
  materialId: string,
  { search, type, page, pageSize }: SupplierFilter,
): Promise<SupplierPage> {
  const from = page * pageSize
  const to = from + pageSize - 1

  const supplierIds = await fetchSupplierIdsByMaterial(materialId)
  if (supplierIds.length === 0) return { rows: [], total: 0 }

  let query = supabase
    .from('suppliers')
    .select(
      'id, name, city, type, status, created_by, supplier_contacts(name, phone, email)',
      {
        count: 'exact',
      },
    )
    .in('id', supplierIds)
    .is('deleted_at', null)
    .order('name')
    .range(from, to)

  if (search.trim()) query = query.ilike('name', `%${search.trim()}%`)
  if (type) query = query.eq('type', type)

  const { data, error, count } = await query
  if (error) throw error

  const createdByIds = [
    ...new Set(data.map((row) => row.created_by).filter(Boolean)),
  ] as string[]
  const namesByUserId = new Map<string, string>()
  if (createdByIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, full_name')
      .in('id', createdByIds)
    if (usersError) throw usersError
    for (const user of users) namesByUserId.set(user.id, user.full_name)
  }

  const rows: SupplierRow[] = data.map((row) => ({
    id: row.id,
    name: row.name,
    city: row.city,
    type: row.type,
    status: row.status as SupplierRow['status'],
    mainContact: row.supplier_contacts[0]
      ? {
          name: row.supplier_contacts[0].name,
          phone: row.supplier_contacts[0].phone,
          email: row.supplier_contacts[0].email,
        }
      : null,
    createdByName: row.created_by ? (namesByUserId.get(row.created_by) ?? null) : null,
  }))

  return { rows, total: count ?? 0 }
}

export async function fetchFavoriteSupplierIds(
  supplierIds: string[],
): Promise<Set<string>> {
  if (supplierIds.length === 0) return new Set()

  const { data, error } = await supabase
    .from('supplier_favorites')
    .select('supplier_id')
    .in('supplier_id', supplierIds)

  if (error) throw error
  return new Set(data.map((row) => row.supplier_id))
}

export async function setFavoriteSupplier(
  tenantId: string,
  userId: string,
  supplierId: string,
  favorite: boolean,
): Promise<void> {
  if (favorite) {
    const { error } = await supabase
      .from('supplier_favorites')
      .upsert({ tenant_id: tenantId, user_id: userId, supplier_id: supplierId })
    if (error) throw error
    return
  }

  const { error } = await supabase
    .from('supplier_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('supplier_id', supplierId)
  if (error) throw error
}

export async function deleteMaterial(materialId: string): Promise<void> {
  const { error } = await supabase
    .from('materials')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', materialId)
  if (error) throw error
}

export async function deleteSupplier(supplierId: string): Promise<void> {
  const { error } = await supabase
    .from('suppliers')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', supplierId)
  if (error) throw error
}

export async function fetchSupplierReport(): Promise<SupplierReportRow[]> {
  const { data, error } = await supabase
    .from('suppliers')
    .select(
      'id, name, city, supplier_contacts(name), supplier_materials(material_variants(materials(name)))',
    )
    .is('deleted_at', null)
    .order('name')

  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    city: row.city,
    contactName: row.supplier_contacts[0]?.name ?? null,
    materials: [
      ...new Set(
        row.supplier_materials
          .map((link) => link.material_variants?.materials?.name)
          .filter((name): name is string => Boolean(name)),
      ),
    ],
  }))
}

export async function fetchUnits(): Promise<{ id: string; name: string }[]> {
  const { data, error } = await supabase
    .from('units')
    .select('id, name')
    .is('deleted_at', null)
    .order('name')
  if (error) throw error
  return data
}

export async function fetchSupplierEmailsByMaterial(
  materialId: string,
): Promise<{ id: string; name: string; email: string }[]> {
  const supplierIds = await fetchSupplierIdsByMaterial(materialId)
  if (supplierIds.length === 0) return []

  const { data, error } = await supabase
    .from('suppliers')
    .select('id, name, supplier_contacts(email)')
    .in('id', supplierIds)
    .is('deleted_at', null)
    .order('name')

  if (error) throw error

  return data
    .map((row) => ({
      id: row.id,
      name: row.name,
      email: row.supplier_contacts[0]?.email ?? null,
    }))
    .filter((row): row is { id: string; name: string; email: string } =>
      Boolean(row.email),
    )
}

export async function fetchSupplierDetail(
  supplierId: string,
): Promise<SupplierFormValues> {
  const { data, error } = await supabase
    .from('suppliers')
    .select(
      'name, type, city, status, notes, supplier_contacts(name, phone, email), supplier_documents(cnpj), supplier_materials(material_variant_id)',
    )
    .eq('id', supplierId)
    .single()

  if (error) throw error

  return {
    name: data.name,
    type: data.type ?? '',
    city: data.city ?? '',
    status: data.status as SupplierFormValues['status'],
    notes: data.notes ?? '',
    cnpjs: data.supplier_documents.map((document) => document.cnpj),
    contactName: data.supplier_contacts[0]?.name ?? '',
    contactPhone: data.supplier_contacts[0]?.phone ?? '',
    contactEmail: data.supplier_contacts[0]?.email ?? '',
    materialVariantIds: data.supplier_materials.map((link) => link.material_variant_id),
  }
}

export async function createSupplier(
  tenantId: string,
  values: SupplierFormValues,
): Promise<string> {
  const { data, error } = await supabase
    .from('suppliers')
    .insert({
      tenant_id: tenantId,
      name: values.name,
      type: values.type || null,
      city: values.city || null,
      status: values.status,
      notes: values.notes || null,
    })
    .select('id')
    .single()
  if (error) throw error

  const supplierId = data.id
  await writeSupplierRelations(tenantId, supplierId, values)
  return supplierId
}

export async function updateSupplier(
  tenantId: string,
  supplierId: string,
  values: SupplierFormValues,
): Promise<void> {
  const { error } = await supabase
    .from('suppliers')
    .update({
      name: values.name,
      type: values.type || null,
      city: values.city || null,
      status: values.status,
      notes: values.notes || null,
    })
    .eq('id', supplierId)
  if (error) throw error

  await supabase.from('supplier_contacts').delete().eq('supplier_id', supplierId)
  await supabase.from('supplier_documents').delete().eq('supplier_id', supplierId)
  await supabase.from('supplier_materials').delete().eq('supplier_id', supplierId)
  await writeSupplierRelations(tenantId, supplierId, values)
}

async function writeSupplierRelations(
  tenantId: string,
  supplierId: string,
  values: SupplierFormValues,
): Promise<void> {
  if (values.contactName || values.contactPhone || values.contactEmail) {
    const { error } = await supabase.from('supplier_contacts').insert({
      tenant_id: tenantId,
      supplier_id: supplierId,
      name: values.contactName || 'Contato principal',
      phone: values.contactPhone || null,
      email: values.contactEmail || null,
    })
    if (error) throw error
  }

  for (const cnpj of values.cnpjs) {
    const { error } = await supabase
      .from('supplier_documents')
      .insert({ tenant_id: tenantId, supplier_id: supplierId, cnpj })
    if (error) throw error
  }

  for (const materialVariantId of values.materialVariantIds) {
    const { error } = await supabase.from('supplier_materials').insert({
      tenant_id: tenantId,
      supplier_id: supplierId,
      material_variant_id: materialVariantId,
    })
    if (error) throw error
  }
}

export async function createMaterial(
  tenantId: string,
  values: MaterialFormValues,
): Promise<MaterialRow> {
  const { data, error } = await supabase
    .from('materials')
    .insert({
      tenant_id: tenantId,
      name: values.name,
      category_id: values.categoryId,
      icon: values.icon,
      ...translationColumns(values),
    })
    .select('id, name, category_id, icon')
    .single()

  if (error) throw error

  return {
    id: data.id,
    name: data.name,
    categoryId: data.category_id,
    icon: data.icon,
    supplierCount: 0,
  }
}

export async function fetchSupplierCnpjs(supplierId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('supplier_documents')
    .select('cnpj')
    .eq('supplier_id', supplierId)
    .is('deleted_at', null)

  if (error) throw error
  return data.map((row) => row.cnpj)
}

export async function resolveSupplierCnae(cnpj: string): Promise<ResolvedCnae> {
  const { data, error } = await supabase.functions.invoke('resolve-supplier-cnae', {
    body: { cnpj },
  })
  if (error) throw new Error(await edgeFunctionErrorMessage(error))
  return data
}

export async function discoverSimilarSuppliers(
  cnae: string,
  uf: string,
): Promise<CompanyCandidate[]> {
  const { data, error } = await supabase.functions.invoke('discover-suppliers-by-cnae', {
    body: { cnae, uf },
  })
  if (error) throw new Error(await edgeFunctionErrorMessage(error))
  return data
}

export async function lookupSupplierContact(cnpj: string): Promise<ContactInfo | null> {
  const { data, error } = await supabase.functions.invoke('lookup-supplier-contact', {
    body: { cnpj },
  })
  if (error) throw new Error(await edgeFunctionErrorMessage(error))
  return data
}
