import { useState } from 'react'
import { Button, Card, Input } from '../../components'
import {
  getVocabularyOverrides,
  VOCABULARY_KEYS,
  type VocabularyKey,
} from '../../core/config'
import type { Vocabulary } from '../../core/config'
import { i18n, LOCALE_NAMES, SUPPORTED_LOCALES, type Locale } from '../../core/i18n'
import type { VocabularyByLocale } from './types'
import { useTranslation } from 'react-i18next'

export interface VocabularySectionProps {
  vocabulary: Vocabulary
  onSave: (vocabulary: VocabularyByLocale) => void
  isSaving: boolean
}

const FIELD_LABEL_KEYS = {
  unit: 'vocabularySection.fieldUnit',
  request: 'vocabularySection.fieldRequest',
  supplier: 'vocabularySection.fieldSupplier',
  material: 'vocabularySection.fieldMaterial',
} as const satisfies Record<VocabularyKey, string>

type Draft = Record<Locale, Record<string, string>>

function buildDraft(vocabulary: Vocabulary): Draft {
  return Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [
      locale,
      { ...getVocabularyOverrides(vocabulary, locale) },
    ]),
  ) as Draft
}

// Só o que o tenant quer sobrescrever é gravado; campo vazio usa o texto base do idioma.
function toPayload(draft: Draft): VocabularyByLocale {
  const result: VocabularyByLocale = {}
  for (const locale of SUPPORTED_LOCALES) {
    const entries = Object.entries(draft[locale]).filter(
      ([, value]) => value.trim() !== '',
    )
    if (entries.length > 0)
      result[locale] = Object.fromEntries(entries.map(([k, v]) => [k, v.trim()]))
  }
  return result
}

export function VocabularySection({
  vocabulary,
  onSave,
  isSaving,
}: VocabularySectionProps) {
  const { t } = useTranslation('admin')
  const [draft, setDraft] = useState<Draft>(() => buildDraft(vocabulary))
  const [editingLocale, setEditingLocale] = useState<Locale>('pt-BR')
  const baseT = i18n.getFixedT(editingLocale, 'common')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    onSave(toPayload(draft))
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-ink">
          {t('vocabularySection.vocabulario')}
        </h2>
        <p className="text-sm text-ink-muted">{t('vocabularySection.description')}</p>
        <div
          role="group"
          aria-label={t('vocabularySection.languageGroup')}
          className="flex gap-2"
        >
          {SUPPORTED_LOCALES.map((locale) => (
            <Button
              key={locale}
              type="button"
              variant={locale === editingLocale ? 'primary' : 'secondary'}
              aria-pressed={locale === editingLocale}
              onClick={() => setEditingLocale(locale)}
            >
              {LOCALE_NAMES[locale]}
            </Button>
          ))}
        </div>
        {VOCABULARY_KEYS.map((key) => (
          <Input
            key={`${editingLocale}-${key}`}
            label={t(FIELD_LABEL_KEYS[key])}
            placeholder={baseT(`vocabulary.${key}`)}
            value={draft[editingLocale][key] ?? ''}
            onChange={(e) =>
              setDraft((current) => ({
                ...current,
                [editingLocale]: { ...current[editingLocale], [key]: e.target.value },
              }))
            }
          />
        ))}
        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving}>
            {t('vocabularySection.salvarVocabulario')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
