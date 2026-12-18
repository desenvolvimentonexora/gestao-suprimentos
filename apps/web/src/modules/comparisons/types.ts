import type { MeasureFields } from '../../lib/measureTotals'
export type ComparisonStatus =
  'draft' | 'pending_approval' | 'approved' | 'pending_release' | 'released' | 'rejected'

export interface ComparisonRequestItemRow extends MeasureFields {
  id: string
  materialName: string
  materialDescription: string | null
  quantity: number
  unitOfMeasure: string | null
}

export interface ComparisonQuotationItemPrice {
  requestItemId: string
  quotationItemId: string | null
  unitPrice: number | null
  leadTimeDays: number | null
}

export interface ComparisonQuotationRow {
  quotationId: string
  supplierName: string
  freight: number | null
  paymentTerms: string | null
  deliveryDays: number | null
  unmatchedItemsCount: number
  prices: ComparisonQuotationItemPrice[]
}

export interface ComparableRequestRow {
  requestId: string
  unitName: string
  externalRef: string | null
  sequenceNumber: number | null
  comparisonId: string | null
  comparisonStatus: ComparisonStatus | null
  winningQuotationId: string | null
  createdByName: string | null
  createdAt: string | null
  notes: string | null
  requestItems: ComparisonRequestItemRow[]
  quotations: ComparisonQuotationRow[]
}

export interface ExtractedQuoteItem {
  description: string
  quantity: number | null
  unitPrice: number
  leadTimeDays: number | null
}

export interface ExtractedQuoteData {
  items: ExtractedQuoteItem[]
  freight: number | null
  paymentTerms: string | null
}

export interface ExtractedItemReview extends ExtractedQuoteItem {
  requestItemId: string | null
  confidence: number
}

// Item que a captura automática (e-mail do fornecedor) extraiu mas não
// conseguiu casar com nenhum item da SOL — fica pendente de revisão manual
// em vez de ser descartado silenciosamente.
export interface UnmatchedQuotationItemRow {
  id: string
  description: string
  quantity: number | null
  unitPrice: number
  leadTimeDays: number | null
}

export interface SupplierOption {
  id: string
  name: string
}

export interface PendingApprovalRow {
  comparisonId: string
  requestId: string
  unitName: string
  externalRef: string | null
  sequenceNumber: number | null
  totalValue: number
  itemCount: number
  supplierCount: number
  paymentConditionNote: string | null
  note: string | null
  submittedByName: string | null
  submittedAt: string | null
}

export interface PendingReleaseRow {
  comparisonId: string
  requestId: string
  unitName: string
  externalRef: string | null
  sequenceNumber: number | null
  totalValue: number
  itemCount: number
  supplierCount: number
  paymentConditionNote: string | null
  note: string | null
  submittedByName: string | null
  submittedAt: string | null
  approvedByName: string | null
  approvedAt: string | null
  financialChargeRequested: boolean
  paymentProofConfirmedAt: string | null
}

export interface HistoryRow {
  comparisonId: string
  unitName: string
  externalRef: string | null
  status: ComparisonStatus
  rejectionReason: string | null
  releasedAt: string | null
  order: { orderNumber: string; status: OrderStatus } | null
}

export interface ReleasedComparisonRow {
  comparisonId: string
  requestId: string
  unitId: string
  unitName: string
  externalRef: string | null
  sequenceNumber: number | null
  totalValue: number
  itemCount: number
  supplierCount: number
  note: string | null
  submittedByName: string | null
  submittedAt: string | null
  releasedByName: string | null
  releasedAt: string | null
}

export type OrderStatus = 'issued' | 'cancelled'

// Pedido é emitido no ERP do cliente, não no nosso sistema — o comprador
// importa aqui o Excel do pedido de compra que o ERP gerou. Cada linha
// da planilha traz o número da SOL (external_ref) para casar com a
// comparação já liberada correspondente.
export interface OrderImportColumnMapping {
  externalRef: string
  orderNumber: string
  /** Só usada quando a SOL não bate com nenhuma comparação liberada (pedido avulso). */
  unit: string
  supplier: string
  material: string
  materialCode: string
  quantity: string
  unitPrice: string
  expectedDeliveryDate: string
}

export interface OrderImportRowError {
  row: number
  reason: string
}

export interface OrderImportItemRow {
  supplierId: string
  materialId: string | null
  materialNameRaw: string
  requestItemId: string | null
  quantity: number
  unitPrice: number
}

export interface OrderImportGroup {
  /** null para pedido avulso (SOL não encontrada entre as comparações liberadas). */
  comparisonId: string | null
  requestId: string | null
  unitId: string
  orderNumber: string
  expectedDeliveryDate: string | null
  items: OrderImportItemRow[]
}

export interface OrderImportParseResult {
  successes: OrderImportGroup[]
  errors: OrderImportRowError[]
}

export interface OrderImportComparisonOption {
  comparisonId: string
  requestId: string
  unitId: string
  externalRef: string
  hasOrder: boolean
}

export interface OrderImportMaterialOption {
  id: string
  name: string
  code: string | null
}

export interface OrderImportRequestItemOption {
  id: string
  requestId: string
  materialId: string
}

export interface OrderImportUnitOption {
  id: string
  name: string
}

export interface OrderImportContext {
  comparisons: OrderImportComparisonOption[]
  units: OrderImportUnitOption[]
  suppliers: SupplierOption[]
  materials: OrderImportMaterialOption[]
  requestItems: OrderImportRequestItemOption[]
}
