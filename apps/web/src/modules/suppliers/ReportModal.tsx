import { i18n } from '../../core/i18n'
import * as XLSX from 'xlsx'
import { Button, Modal } from '../../components'
import type { SupplierReportRow } from './types'
import { useTranslation } from 'react-i18next'

export interface ReportModalProps {
  isOpen: boolean
  onClose: () => void
  rows: SupplierReportRow[]
}

function exportToExcel(rows: SupplierReportRow[]) {
  const sheetRows = rows.map((row) => ({
    [i18n.t('report.name', { ns: 'suppliers' })]: row.name,
    [i18n.t('report.materials', { ns: 'suppliers' })]: row.materials.join(', '),
    [i18n.t('report.city', { ns: 'suppliers' })]: row.city ?? '',
    [i18n.t('report.contact', { ns: 'suppliers' })]: row.contactName ?? '',
  }))
  const worksheet = XLSX.utils.json_to_sheet(sheetRows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    i18n.t('report.sheet', { ns: 'suppliers' }),
  )
  XLSX.writeFile(workbook, 'fornecedores.xlsx')
}

export function ReportModal({ isOpen, onClose, rows }: ReportModalProps) {
  const { t } = useTranslation('suppliers')
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('reportModal.relatorioDeFornecedores')}
    >
      <div className="max-h-96 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th className="py-1 pr-2">{t('reportModal.nome')}</th>
              <th className="py-1 pr-2">{t('reportModal.materiais')}</th>
              <th className="py-1 pr-2">{t('reportModal.cidade')}</th>
              <th className="py-1 pr-2">{t('reportModal.contato')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line">
                <td className="py-1 pr-2 text-ink">{row.name}</td>
                <td className="py-1 pr-2 text-ink-muted">{row.materials.join(', ')}</td>
                <td className="py-1 pr-2 text-ink-muted">{row.city}</td>
                <td className="py-1 pr-2 text-ink-muted">{row.contactName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button onClick={() => exportToExcel(rows)}>
        {t('reportModal.exportarExcel')}
      </Button>
    </Modal>
  )
}
