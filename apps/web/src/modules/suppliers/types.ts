import type { Dimensions } from '../../lib/length'
export interface CategoryRow {
  id: string
  name: string
  slug: string
  icon: string
  /** Traduções curadas (sem IA), ex.: { en: 'Engineering' }. */
  name_i18n?: Record<string, string> | null
}

export interface MaterialTranslationSuggestion {
  id: string
  en: string
  es: string
  warning: 'tokens' | 'missing' | null
  lostTokens?: string[]
}

/** Tradução enviada junto ao salvar um material. `keepSource`: não tocou na tradução — mantém a base antiga (fica desatualizada). */
export interface MaterialTranslationInput {
  enabled: boolean
  en: string
  es: string
  keepSource: boolean
}

export interface MaterialFormValues {
  name: string
  categoryId: string
  icon: string
  translation?: MaterialTranslationInput
}

export interface MaterialRow {
  id: string
  name: string
  translate_enabled?: boolean
  name_i18n?: Record<string, string> | null
  name_i18n_source?: string | null
  categoryId: string
  supplierCount: number
  icon: string
}

/** Campos editáveis de um insumo; usado ao atualizar (todos os valores já em unidades de gravação: kg, mm, m²). */
export interface VariantUpdateInput {
  materialId: string
  code: string
  description: string
  unitOfMeasure: string
  translation?: { en: string; es: string }
  weightKg: number | null
  areaM2: number | null
  dimensions: Dimensions
}

export interface MaterialVariantRow {
  id: string
  materialId: string
  materialName: string
  code: string | null
  description: string | null
  unitOfMeasure: string | null
  translate_enabled?: boolean
  description_i18n?: Record<string, string> | null
  description_i18n_source?: string | null
  /** Peso por unidade, sempre em kg (a exibição converte para lb em inglês). */
  weight_kg?: number | null
  /** Dimensões em mm (a exibição converte para polegadas em inglês). */
  /** Área por unidade, sempre em m² (a exibição converte para ft² em inglês). */
  area_m2?: number | null
  length_mm?: number | null
  width_mm?: number | null
  height_mm?: number | null
  diameter_mm?: number | null
}

export interface SupplierContactRow {
  name: string
  phone: string | null
  email: string | null
}

export interface SupplierReportRow {
  id: string
  name: string
  city: string | null
  contactName: string | null
  materials: string[]
}

export interface SupplierRow {
  id: string
  name: string
  city: string | null
  type: string | null
  status: 'active' | 'inactive'
  mainContact: SupplierContactRow | null
  createdByName: string | null
}

export interface ResolvedCnae {
  cnae: string
  cnaeDescricao: string
  uf: string
}

export interface CompanyCandidate {
  razaoSocial: string
  nomeFantasia: string | null
  cnpj: string
  cidade: string | null
  uf: string | null
  cnae: string | null
  cnaeDescricao: string | null
  porte: string | null
}

// O actor de descoberta (Apify) não retorna e-mail, só telefone — e-mail
// continua disponível pro comprador preencher manualmente no formulário, só
// não vem pré-preenchido.
export interface ContactInfo {
  phone: string | null
}
