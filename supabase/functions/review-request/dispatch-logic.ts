export interface DispatchRequestItem {
  materialId: string
  materialCode: string | null
  materialName: string
  quantity: number
  unitOfMeasure: string | null
}

export interface SupplierEmailOption {
  supplierId: string
  supplierName: string
  email: string
}

export interface SupplierEmailGroup {
  supplierId: string
  supplierName: string
  email: string
  items: DispatchRequestItem[]
}

export type GroupItemsResult =
  | { ok: true; groups: SupplierEmailGroup[] }
  | { ok: false; missingMaterialNames: string[] }

// Sem envio parcial: se qualquer insumo não tiver fornecedor elegível, o
// resultado inteiro é de bloqueio — nenhum grupo é retornado, mesmo que
// outros insumos tivessem fornecedor.
export function groupItemsBySupplier(
  items: DispatchRequestItem[],
  suppliersByMaterialId: Map<string, SupplierEmailOption[]>,
): GroupItemsResult {
  const missingMaterialNames: string[] = []
  const groupsBySupplierId = new Map<string, SupplierEmailGroup>()

  for (const item of items) {
    const suppliers = suppliersByMaterialId.get(item.materialId) ?? []
    if (suppliers.length === 0) {
      missingMaterialNames.push(item.materialName)
      continue
    }
    for (const supplier of suppliers) {
      const existing = groupsBySupplierId.get(supplier.supplierId)
      if (existing) {
        existing.items.push(item)
      } else {
        groupsBySupplierId.set(supplier.supplierId, {
          supplierId: supplier.supplierId,
          supplierName: supplier.supplierName,
          email: supplier.email,
          items: [item],
        })
      }
    }
  }

  if (missingMaterialNames.length > 0) {
    return { ok: false, missingMaterialNames }
  }
  return { ok: true, groups: [...groupsBySupplierId.values()] }
}

export function buildBlockedReason(missingMaterialNames: string[]): string {
  return `Sem fornecedor cadastrado para: ${missingMaterialNames.join(', ')}`
}

export function buildSendFailureReason(failedSupplierName: string, alreadySentSupplierNames: string[]): string {
  if (alreadySentSupplierNames.length === 0) {
    return `Falha ao enviar pra ${failedSupplierName}.`
  }
  return `Falha ao enviar pra ${failedSupplierName}; ${alreadySentSupplierNames.join(', ')} já recebeu e-mail — não reenviar.`
}

export function formatRequestNumber(externalRef: string | null, sequenceNumber: number | null): string {
  if (externalRef) return externalRef
  if (sequenceNumber != null) return `SOL ${sequenceNumber}`
  return '—'
}

export type EmailLocale = 'pt-BR' | 'en' | 'es'

// E-mail vai a fornecedor: idioma base do tenant (settings.default_locale).
const EMAIL_TEXT = {
  'pt-BR': {
    subject: (n: string) => `Cotação — ${n}`,
    greeting: (s: string) => `Olá, ${s}.`,
    intro: (n: string, label: string, unit: string) =>
      `Pedimos uma cotação para os itens abaixo, referente à ${n} (${label}: ${unit}):`,
    deadline: (d: string) => `Prazo de entrega desejado: ${d}.`,
    tbd: 'a definir',
    reply: 'Por favor, responda este e-mail com sua cotação (preço, prazo de entrega e condição de pagamento).',
    thanks: 'Obrigado,',
  },
  en: {
    subject: (n: string) => `Quote — ${n}`,
    greeting: (s: string) => `Hello, ${s}.`,
    intro: (n: string, label: string, unit: string) =>
      `We are requesting a quote for the items below, regarding ${n} (${label}: ${unit}):`,
    deadline: (d: string) => `Desired delivery date: ${d}.`,
    tbd: 'to be defined',
    reply: 'Please reply to this email with your quote (price, lead time and payment terms).',
    thanks: 'Thank you,',
  },
  es: {
    subject: (n: string) => `Cotización — ${n}`,
    greeting: (s: string) => `Hola, ${s}.`,
    intro: (n: string, label: string, unit: string) =>
      `Solicitamos una cotización para los ítems a continuación, referente a ${n} (${label}: ${unit}):`,
    deadline: (d: string) => `Plazo de entrega deseado: ${d}.`,
    tbd: 'por definir',
    reply: 'Por favor, responda a este correo con su cotización (precio, plazo de entrega y condición de pago).',
    thanks: 'Gracias,',
  },
} as const

export interface DispatchEmailContext {
  locale?: EmailLocale
  requestNumber: string
  unitLabel: string
  unitName: string
  neededBy: string | null
}

export interface DispatchEmail {
  to: string
  subject: string
  body: string
}

function formatNeededBy(neededBy: string | null, locale: EmailLocale): string {
  if (!neededBy) return EMAIL_TEXT[locale].tbd
  return new Intl.DateTimeFormat(locale).format(new Date(`${neededBy}T00:00:00`))
}

export function buildDispatchEmail(group: SupplierEmailGroup, context: DispatchEmailContext): DispatchEmail {
  const locale = context.locale ?? 'pt-BR'
  const text = EMAIL_TEXT[locale]
  const subject = text.subject(context.requestNumber)
  const itemLines = group.items
    .map((item) => `- ${item.materialName}: ${item.quantity} ${item.unitOfMeasure ?? ''}`.trim())
    .join('\n')
  const body = [
    text.greeting(group.supplierName),
    '',
    text.intro(context.requestNumber, context.unitLabel, context.unitName),
    '',
    itemLines,
    '',
    text.deadline(formatNeededBy(context.neededBy, locale)),
    '',
    text.reply,
    '',
    text.thanks,
    'Nexora',
  ].join('\n')
  return { to: group.email, subject, body }
}
