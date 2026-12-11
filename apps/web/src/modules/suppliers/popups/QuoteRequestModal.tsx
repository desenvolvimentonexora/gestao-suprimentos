import { getTenantDefaultLocale, i18n } from '../../../core/i18n'
import { useState } from 'react'
import { Input, Modal } from '../../../components'
import { useTranslation } from 'react-i18next'

export interface QuoteRequestSupplier {
  id: string
  name: string
  email: string
}

export interface QuoteRequestUnit {
  id: string
  name: string
}

export interface QuoteRequestModalProps {
  isOpen: boolean
  onClose: () => void
  materialName: string
  suppliersWithEmail: QuoteRequestSupplier[]
  units: QuoteRequestUnit[]
}

export function QuoteRequestModal({
  isOpen,
  onClose,
  materialName,
  suppliersWithEmail,
  units,
}: QuoteRequestModalProps) {
  const { t } = useTranslation('suppliers')
  const [unitId, setUnitId] = useState(units[0]?.id ?? '')
  const [solNumber, setSolNumber] = useState('')

  const unitName = units.find((unit) => unit.id === unitId)?.name ?? ''

  // O e-mail vai a fornecedores: usa o idioma padrão do tenant.
  const tt = i18n.getFixedT(getTenantDefaultLocale(), 'suppliers')
  const subject = tt('quoteRequest.subject', { material: materialName })
  const bodyLines = [
    tt('quoteRequest.bodyUnit', { unit: unitName }),
    tt('quoteRequest.bodyMaterial', { material: materialName }),
    solNumber ? tt('quoteRequest.bodySol', { sol: solNumber }) : null,
  ].filter(Boolean)
  const bcc = suppliersWithEmail.map((supplier) => supplier.email).join(',')
  const mailtoHref = `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('quoteRequestModal.pedirOrcamento')}
    >
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-ink">
            {t('quoteRequestModal.fornecedores')}
          </p>
          <p className="text-xs text-ink-muted">
            {t('quoteRequestModal.vaoViaCopiaOcultaBcc')}
          </p>
          <ul className="mt-1 text-sm text-ink-muted">
            {suppliersWithEmail.map((supplier) => (
              <li key={supplier.id}>{supplier.name}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="quote-unit" className="text-sm font-medium text-ink">
            {t('quoteRequestModal.obra')}
          </label>
          <select
            id="quote-unit"
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </div>

        <Input label={t('quoteRequestModal.material')} value={materialName} readOnly />

        <Input
          label={t('quoteRequestModal.nDaSol')}
          value={solNumber}
          onChange={(e) => setSolNumber(e.target.value)}
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-line px-4 py-2 text-sm text-ink hover:bg-bg"
          >
            {t('quoteRequestModal.cancelar')}
          </button>
          <a
            href={mailtoHref}
            className="rounded bg-primary px-4 py-2 text-sm text-white hover:opacity-90"
          >
            {t('quoteRequestModal.abrirNoOutlook')}
          </a>
        </div>
      </div>
    </Modal>
  )
}
