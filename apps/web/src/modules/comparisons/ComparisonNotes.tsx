import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export interface ComparisonNotesProps {
  notes: string | null
  onUpdateNotes: (notes: string) => void
}

export function ComparisonNotes({ notes, onUpdateNotes }: ComparisonNotesProps) {
  const { t } = useTranslation('comparisons')
  const [draft, setDraft] = useState(notes ?? '')

  return (
    <div className="flex flex-col gap-1 rounded-md border border-line bg-surface p-4">
      <label
        htmlFor="comparison-notes"
        className="text-xs font-medium uppercase tracking-wide text-ink-muted"
      >
        {t('comparisonNotes.observacoes')}
      </label>
      <textarea
        id="comparison-notes"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== (notes ?? '')) onUpdateNotes(draft)
        }}
        rows={3}
        className="rounded-sm border border-line bg-bg px-3 py-2 text-sm text-ink"
      />
    </div>
  )
}
