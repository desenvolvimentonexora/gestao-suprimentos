import { useEffect, useState } from 'react'
import { Button, Modal, Spinner } from '../../components'
import { useTranslation } from 'react-i18next'
import type { MaterialTranslationSuggestion } from './types'

export interface TranslateMaterialsModalProps {
  isOpen: boolean
  /** Itens a traduzir: nome do material ou descrição do insumo (id + texto canônico). */
  items: { id: string; name: string }[]
  onClose: () => void
  onSuggest: (
    items: { id: string; name: string }[],
  ) => Promise<MaterialTranslationSuggestion[]>
  onConfirm: (
    rows: { id: string; name: string; en: string; es: string }[],
  ) => Promise<void>
}

interface Row extends MaterialTranslationSuggestion {
  name: string
}

// Montado só quando aberto (estado sempre começa limpo). Tradução em lote: a IA sugere, a pessoa revisa/edita cada linha e só então grava.
export function TranslateMaterialsModal({
  isOpen,
  items,
  onClose,
  onSuggest,
  onConfirm,
}: TranslateMaterialsModalProps) {
  const { t } = useTranslation('suppliers')
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    onSuggest(items.map((m) => ({ id: m.id, name: m.name })))
      .then((suggestions) => {
        if (cancelled) return
        const byId = new Map(suggestions.map((s) => [s.id, s]))
        setRows(
          items.map((m) => ({
            name: m.name,
            ...(byId.get(m.id) ?? {
              id: m.id,
              en: m.name,
              es: m.name,
              warning: 'missing' as const,
            }),
          })),
        )
      })
      .catch(
        (e: unknown) =>
          !cancelled &&
          setError(e instanceof Error ? e.message : t('materialTranslation.failed')),
      )
    return () => {
      cancelled = true
    }
    // onSuggest é recriado a cada render do pai; só abrir/fechar dispara a busca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, items])

  function update(id: string, field: 'en' | 'es', value: string) {
    setRows(
      (current) =>
        current?.map((row) =>
          row.id === id ? { ...row, [field]: value, warning: null } : row,
        ) ?? null,
    )
  }

  async function confirm() {
    if (!rows) return
    setSaving(true)
    try {
      await onConfirm(
        rows.map((r) => ({ id: r.id, name: r.name, en: r.en.trim(), es: r.es.trim() })),
      )
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('materialTranslation.failed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('materialTranslation.modalTitle')}>
      <div className="flex flex-col gap-3">
        <p className="text-sm text-ink-muted">{t('materialTranslation.modalIntro')}</p>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        {!rows && !error && (
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <Spinner /> {t('materialTranslation.suggesting')}
          </p>
        )}
        {rows?.map((row) => (
          <div
            key={row.id}
            className="flex flex-col gap-1 rounded border border-line p-2"
          >
            <p className="text-sm font-medium text-ink">{row.name}</p>
            <label className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="w-6">EN</span>
              <input
                aria-label={t('materialTranslation.nameEnOf', { name: row.name })}
                value={row.en}
                onChange={(e) => update(row.id, 'en', e.target.value)}
                className="flex-1 rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="w-6">ES</span>
              <input
                aria-label={t('materialTranslation.nameEsOf', { name: row.name })}
                value={row.es}
                onChange={(e) => update(row.id, 'es', e.target.value)}
                className="flex-1 rounded border border-line bg-surface px-2 py-1 text-sm text-ink"
              />
            </label>
            {row.warning === 'tokens' && (
              <p className="text-xs text-amber-700">
                {t('materialTranslation.warningTokens', {
                  tokens: (row.lostTokens ?? []).join(', '),
                })}
              </p>
            )}
            {row.warning === 'missing' && (
              <p className="text-xs text-amber-700">
                {t('materialTranslation.warningMissing')}
              </p>
            )}
          </div>
        ))}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {t('materialTranslation.cancel')}
          </Button>
          <Button onClick={confirm} disabled={!rows || saving}>
            {t('materialTranslation.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
