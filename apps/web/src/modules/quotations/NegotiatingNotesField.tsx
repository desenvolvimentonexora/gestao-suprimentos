import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { Button } from '../../components'
import { useTranslation } from 'react-i18next'

export interface NegotiatingNotesFieldProps {
  requestId: string
  initialValue: string
  onSave: (requestId: string, value: string) => void
}

// Mesmo padrão do campo de observações de Análise/Disparo de Solicitações
// (apps/web/src/modules/requests/RequestNotesField.tsx) — módulo não importa
// de módulo, então duplicado propositalmente.
export function NegotiatingNotesField({
  requestId,
  initialValue,
  onSave,
}: NegotiatingNotesFieldProps) {
  const { t } = useTranslation('quotations')
  const [draft, setDraft] = useState(initialValue)
  const inputId = `notes-${requestId}`

  function save() {
    onSave(requestId, draft)
  }

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={inputId}
        className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-ink-muted"
      >
        <MessageSquare size={14} className="text-ink-muted" aria-hidden="true" />
        {t('negotiatingNotesField.observacoes')}
        <span className="normal-case">
          {t('negotiatingNotesField.ficamRegistradasAteASol')}
        </span>
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          placeholder={t('negotiatingNotesField.adicionarObservacao')}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          className="flex-1 rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
        />
        <Button type="button" variant="secondary" onClick={save}>
          {t('negotiatingNotesField.adicionar')}
        </Button>
      </div>
    </div>
  )
}
