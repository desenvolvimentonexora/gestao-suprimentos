import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MaterialColumn } from './MaterialColumn'
import type { CategoryRow, MaterialRow } from './types'

const categories: CategoryRow[] = [
  { id: 'c1', name: 'Serralheria', slug: 's', icon: 'wrench' },
]
const base: MaterialRow = {
  id: 'm1',
  name: 'Parafuso 1/4"X60',
  categoryId: 'c1',
  icon: 'wrench',
  supplierCount: 0,
}

function renderColumn(material: MaterialRow, overrides = {}) {
  const props = {
    materials: [material],
    categories,
    selectedCategoryId: null,
    selectedMaterialId: null,
    onSelectMaterial: vi.fn(),
    onCreateMaterial: vi.fn(),
    onUpdateMaterial: vi.fn(),
    onSuggestTranslations: vi
      .fn()
      .mockResolvedValue([
        { id: 'form', en: 'Screw 1/4"X60', es: 'Tornillo 1/4"X60', warning: null },
      ]),
    onSaveTranslations: vi.fn().mockResolvedValue(undefined),
    onDeleteMaterial: vi.fn(),
    materialSearch: '',
    showNewForm: true,
    onCloseNewForm: vi.fn(),
    onOpenReport: vi.fn(),
    ...overrides,
  }
  render(<MaterialColumn {...props} />)
  return props
}

describe('tradução de material', () => {
  it('marcar "Traduzir este material" sugere en/es e envia junto ao salvar', async () => {
    const user = userEvent.setup()
    const props = renderColumn(base)
    await user.type(screen.getByLabelText('Nome do material'), 'Parafuso 1/4"X60')
    await user.click(screen.getByLabelText('Traduzir este material'))
    await waitFor(() =>
      expect(screen.getByLabelText('Nome em inglês')).toHaveValue('Screw 1/4"X60'),
    )
    await user.click(screen.getByRole('button', { name: 'Criar material' }))
    expect(props.onCreateMaterial).toHaveBeenCalledWith(
      expect.objectContaining({
        translation: {
          enabled: true,
          en: 'Screw 1/4"X60',
          es: 'Tornillo 1/4"X60',
          keepSource: false,
        },
      }),
    )
  })

  it('mostra selo de tradução desatualizada e oferece traduzir selecionados', async () => {
    const user = userEvent.setup()
    renderColumn(
      {
        ...base,
        translate_enabled: true,
        name_i18n: { en: 'Screw', es: 'Tornillo' },
        name_i18n_source: 'Parafuso antigo',
      },
      { showNewForm: false },
    )
    expect(screen.getByText('Tradução desatualizada')).toBeInTheDocument()
    await user.click(screen.getByLabelText('Selecionar Parafuso 1/4"X60'))
    expect(
      screen.getByRole('button', { name: 'Traduzir selecionados (1)' }),
    ).toBeInTheDocument()
  })
})
