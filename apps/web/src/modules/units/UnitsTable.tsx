import { Badge, Button } from '../../components'
import type { UnitRow, UnitStatus, UnitType } from './types'
import { useTranslation } from 'react-i18next'

const STATUS_KEYS = {
  active: 'unitFormModal.ativa',
  completed: 'unitFormModal.concluida',
  inactive: 'unitFormModal.inativa',
} as const satisfies Record<UnitStatus, string>

const TYPE_KEYS = {
  obra: 'unitFormModal.obra',
  escritorio: 'unitFormModal.escritorio',
  deposito: 'unitFormModal.deposito',
} as const satisfies Record<UnitType, string>

export interface UnitsTableProps {
  units: UnitRow[]
  search: string
  onSearchChange: (value: string) => void
  statusFilter: UnitStatus | null
  onStatusFilterChange: (value: UnitStatus | null) => void
  typeFilter: UnitType | null
  onTypeFilterChange: (value: UnitType | null) => void
  onAddUnit: () => void
  onEditUnit: (unitId: string) => void
  onDeleteUnit: (unitId: string) => void
}

export function UnitsTable({
  units,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  onAddUnit,
  onEditUnit,
  onDeleteUnit,
}: UnitsTableProps) {
  const { t } = useTranslation('units')
  function handleDelete(unit: UnitRow) {
    if (window.confirm(t('unitsTable.confirmDelete', { name: unit.name }))) {
      onDeleteUnit(unit.id)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 flex-wrap gap-2">
          <input
            type="search"
            placeholder={t('unitsTable.buscarUnidade')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <select
            aria-label={t('unitsTable.filtrarPorStatus')}
            value={statusFilter ?? ''}
            onChange={(e) =>
              onStatusFilterChange((e.target.value || null) as UnitStatus | null)
            }
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">{t('unitsTable.todosOsStatus')}</option>
            {(Object.keys(STATUS_KEYS) as UnitStatus[]).map((status) => (
              <option key={status} value={status}>
                {t(STATUS_KEYS[status])}
              </option>
            ))}
          </select>
          <select
            aria-label={t('unitsTable.filtrarPorTipo')}
            value={typeFilter ?? ''}
            onChange={(e) =>
              onTypeFilterChange((e.target.value || null) as UnitType | null)
            }
            className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">{t('unitsTable.todosOsTipos')}</option>
            {(Object.keys(TYPE_KEYS) as UnitType[]).map((type) => (
              <option key={type} value={type}>
                {t(TYPE_KEYS[type])}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={onAddUnit}>{t('unitsTable.novaUnidade')}</Button>
      </div>

      {units.length === 0 ? (
        <p className="text-sm text-ink-muted">
          {t('unitsTable.nenhumaUnidadeCadastradaAindaCadastre')}
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th className="py-2 font-medium">{t('unitsTable.nome')}</th>
              <th className="py-2 font-medium">{t('unitsTable.cidadeUf')}</th>
              <th className="py-2 font-medium">{t('unitsTable.tipo')}</th>
              <th className="py-2 font-medium">{t('unitsTable.status')}</th>
              <th className="py-2 font-medium">{t('unitsTable.responsavelTecnico')}</th>
              <th className="py-2 font-medium">{t('unitsTable.acoes')}</th>
            </tr>
          </thead>
          <tbody>
            {units.map((unit) => (
              <tr key={unit.id} className="border-b border-line">
                <td className="py-2 text-ink">{unit.name}</td>
                <td className="py-2 text-ink-muted">
                  {unit.city && unit.state ? `${unit.city}/${unit.state}` : '—'}
                </td>
                <td className="py-2 text-ink-muted">{t(TYPE_KEYS[unit.type])}</td>
                <td className="py-2">
                  <Badge>{t(STATUS_KEYS[unit.status])}</Badge>
                </td>
                <td className="py-2 text-ink-muted">{unit.engineerName ?? '—'}</td>
                <td className="py-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label={t('unitsTable.editNamed', { name: unit.name })}
                      onClick={() => onEditUnit(unit.id)}
                      className="text-ink-muted hover:text-ink"
                    >
                      {t('unitsTable.editar')}
                    </button>
                    <button
                      type="button"
                      aria-label={t('unitsTable.deleteNamed', { name: unit.name })}
                      onClick={() => handleDelete(unit)}
                      className="text-ink-muted hover:text-accent"
                    >
                      {t('unitsTable.excluir')}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
