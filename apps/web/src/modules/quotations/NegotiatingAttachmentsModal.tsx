import { FileText, Folder, Trash2 } from 'lucide-react'
import { Button, Modal, Spinner } from '../../components'
import type { NegotiatingAttachmentRow } from './types'
import { useTranslation } from 'react-i18next'

export interface NegotiatingAttachmentsModalProps {
  isOpen: boolean
  onClose: () => void
  requestLabel: string
  attachments: NegotiatingAttachmentRow[]
  isLoading: boolean
  onView: (attachment: { id: string; kind: 'sol' | 'quotation' }) => void
  onDiscardQuotation: (quotationId: string) => void
}

export function NegotiatingAttachmentsModal({
  isOpen,
  onClose,
  requestLabel,
  attachments,
  isLoading,
  onView,
  onDiscardQuotation,
}: NegotiatingAttachmentsModalProps) {
  const { t } = useTranslation('quotations')
  const solAttachments = attachments.filter((a) => a.kind === 'sol')
  const quotationAttachments = attachments.filter((a) => a.kind === 'quotation')

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Arquivos — ${requestLabel}`}
      icon={Folder}
    >
      <div className="flex flex-col gap-4">
        {isLoading ? (
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <Spinner /> {t('negotiatingAttachmentsModal.carregandoArquivos')}
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {t('negotiatingAttachmentsModal.pdfDaSolicitacao')}
              </span>
              {solAttachments.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  {t('negotiatingAttachmentsModal.pdfDaSolicitacaoAindaNao')}
                </p>
              ) : (
                solAttachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-line bg-surface p-3 text-sm"
                  >
                    <span className="flex items-center gap-2 text-ink">
                      <FileText size={16} className="text-ink-muted" aria-hidden="true" />
                      {attachment.fileName}
                    </span>
                    <Button
                      variant="secondary"
                      onClick={() => onView({ id: attachment.id, kind: 'sol' })}
                    >
                      {t('negotiatingAttachmentsModal.ver')}
                    </Button>
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {t('negotiatingAttachmentsModal.cotacoesRecebidas')}
              </span>
              {quotationAttachments.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  {t('negotiatingAttachmentsModal.nenhumaCotacaoRecebidaAinda')}
                </p>
              ) : (
                quotationAttachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-line bg-surface p-3 text-sm"
                  >
                    <span className="flex items-center gap-2 text-ink">
                      <FileText size={16} className="text-ink-muted" aria-hidden="true" />
                      {attachment.supplierName ?? attachment.fileName}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => onView({ id: attachment.id, kind: 'quotation' })}
                      >
                        {t('negotiatingAttachmentsModal.ver')}
                      </Button>
                      {attachment.quotationId && (
                        <button
                          type="button"
                          aria-label={t('negotiatingAttachmentsModal.discardQuotation', {
                            name: attachment.supplierName ?? attachment.fileName,
                          })}
                          onClick={() => onDiscardQuotation(attachment.quotationId!)}
                          className="text-ink-muted hover:text-accent"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
