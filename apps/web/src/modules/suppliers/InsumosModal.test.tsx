import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { InsumosModal } from './InsumosModal'
import type { MaterialRow, MaterialVariantRow } from './types'

const materials: MaterialRow[] = [
  { id: 'm1', name: 'Cimento', categoryId: 'c1', supplierCount: 2, icon: 'layers' },
  { id: 'm2', name: 'Parafuso', categoryId: 'c1', supplierCount: 1, icon: 'wrench' },
]

const variants: MaterialVariantRow[] = [
  {
    id: 'v1',
    materialId: 'm1',
    materialName: 'Cimento',
    code: 'CP-II',
    description: '50kg',
    unitOfMeasure: null,
  },
  {
    id: 'v2',
    materialId: 'm2',
    materialName: 'Parafuso',
    code: '3/4',
    description: 'rosca soberba',
    unitOfMeasure: null,
  },
]

function baseProps() {
  return {
    isOpen: true,
    onClose: vi.fn(),
    materials,
    variants,
    onCreateVariant: vi.fn(),
    onUpdateVariant: vi.fn(),
    isCreating: false,
    onDeleteVariant: vi.fn(),
    onSuggestTranslations: vi.fn().mockResolvedValue([]),
    onSaveTranslations: vi.fn().mockResolvedValue(undefined),
    isDeleting: false,
  }
}

describe('InsumosModal', () => {
  it('lista todos os insumos já cadastrados', () => {
    render(<InsumosModal {...baseProps()} />)
    expect(screen.getByText('Cimento — CP-II — 50kg')).toBeInTheDocument()
    expect(screen.getByText('Parafuso — 3/4 — rosca soberba')).toBeInTheDocument()
  })

  it('filtra os insumos pela busca', async () => {
    render(<InsumosModal {...baseProps()} />)
    await userEvent.type(
      screen.getByPlaceholderText('Buscar por material, código ou descrição'),
      'parafuso',
    )
    expect(screen.queryByText('Cimento — CP-II — 50kg')).not.toBeInTheDocument()
    expect(screen.getByText('Parafuso — 3/4 — rosca soberba')).toBeInTheDocument()
  })

  it('mostra estado vazio quando não há insumos', () => {
    render(<InsumosModal {...baseProps()} variants={[]} />)
    expect(screen.getByText('Nenhum insumo encontrado.')).toBeInTheDocument()
  })

  it('abre o formulário de novo insumo e chama onCreateVariant', async () => {
    const onCreateVariant = vi.fn()
    render(<InsumosModal {...baseProps()} onCreateVariant={onCreateVariant} />)

    await userEvent.click(screen.getByRole('button', { name: '+ Novo insumo' }))
    await userEvent.selectOptions(screen.getByLabelText('Material'), 'm2')
    await userEvent.type(screen.getByLabelText('Código'), '1/2')
    await userEvent.type(screen.getByLabelText('Descrição'), 'rosca fina')
    await userEvent.type(screen.getByLabelText('Unidade'), 'un')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar insumo' }))

    expect(onCreateVariant).toHaveBeenCalledWith(
      'm2',
      '1/2',
      'rosca fina',
      'un',
      undefined,
      null,
      { length_mm: null, width_mm: null, height_mm: null, diameter_mm: null },
      null,
    )
  })

  it('grava o peso em kg e mostra a unidade do idioma no rótulo', async () => {
    const onCreateVariant = vi.fn()
    render(<InsumosModal {...baseProps()} onCreateVariant={onCreateVariant} />)

    await userEvent.click(screen.getByRole('button', { name: '+ Novo insumo' }))
    await userEvent.type(screen.getByLabelText('Código'), '1/2')
    await userEvent.type(screen.getByLabelText('Peso por unidade (kg)'), '12,5')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar insumo' }))

    expect(onCreateVariant).toHaveBeenCalledWith(
      expect.any(String),
      '1/2',
      '',
      '',
      undefined,
      12.5,
      { length_mm: null, width_mm: null, height_mm: null, diameter_mm: null },
      null,
    )
  })

  it('grava as dimensões em mm e mostra na lista', async () => {
    const onCreateVariant = vi.fn()
    render(<InsumosModal {...baseProps()} onCreateVariant={onCreateVariant} />)

    await userEvent.click(screen.getByRole('button', { name: '+ Novo insumo' }))
    await userEvent.type(screen.getByLabelText('Código'), 'V10')
    await userEvent.type(screen.getByLabelText('Comprimento'), '6000')
    await userEvent.type(screen.getByLabelText('Diâmetro'), '12,5')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar insumo' }))

    expect(onCreateVariant).toHaveBeenCalledWith(
      expect.any(String),
      'V10',
      '',
      '',
      undefined,
      null,
      { length_mm: 6000, width_mm: null, height_mm: null, diameter_mm: 12.5 },
      null,
    )
  })

  it('mostra as dimensões do insumo na lista', () => {
    const variants = [
      {
        id: 'v8',
        materialId: 'm1',
        materialName: 'Vergalhão',
        code: 'V1',
        description: null,
        unitOfMeasure: null,
        length_mm: 6000,
        diameter_mm: 10,
      },
    ]
    render(<InsumosModal {...baseProps()} variants={variants} />)
    expect(screen.getByText(/C 6\.000 mm × Ø 10 mm/)).toBeInTheDocument()
  })

  it('grava a área em m² e mostra na lista', async () => {
    const onCreateVariant = vi.fn()
    const { rerender } = render(
      <InsumosModal {...baseProps()} onCreateVariant={onCreateVariant} />,
    )

    await userEvent.click(screen.getByRole('button', { name: '+ Novo insumo' }))
    await userEvent.type(screen.getByLabelText('Código'), 'P1')
    await userEvent.type(screen.getByLabelText('Área por unidade (m²)'), '1,44')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar insumo' }))

    expect(onCreateVariant).toHaveBeenCalledWith(
      expect.any(String),
      'P1',
      '',
      '',
      undefined,
      null,
      { length_mm: null, width_mm: null, height_mm: null, diameter_mm: null },
      1.44,
    )

    rerender(
      <InsumosModal
        {...baseProps()}
        variants={[
          {
            id: 'v7',
            materialId: 'm1',
            materialName: 'Piso',
            code: 'P1',
            description: null,
            unitOfMeasure: null,
            area_m2: 1.44,
          },
        ]}
      />,
    )
    expect(screen.getByText(/Área: 1,44 m²/)).toBeInTheDocument()
  })

  it('edita um insumo existente e só regrava o que foi alterado', async () => {
    const onUpdateVariant = vi.fn()
    const variants = [
      {
        id: 'v5',
        materialId: 'm1',
        materialName: 'Cimento',
        code: 'C1',
        description: 'saco',
        unitOfMeasure: 'kg',
        weight_kg: 50,
        length_mm: 6000,
      },
    ]
    render(
      <InsumosModal
        {...baseProps()}
        variants={variants}
        onUpdateVariant={onUpdateVariant}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: /^Editar Cimento/ }))
    expect(screen.getByLabelText('Peso por unidade (kg)')).toHaveValue('50')
    expect(screen.getByLabelText('Código')).toHaveValue('C1')

    await userEvent.clear(screen.getByLabelText('Área por unidade (m²)'))
    await userEvent.type(screen.getByLabelText('Área por unidade (m²)'), '2,5')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(onUpdateVariant).toHaveBeenCalledWith('v5', {
      materialId: 'm1',
      code: 'C1',
      description: 'saco',
      unitOfMeasure: 'kg',
      translation: undefined,
      weightKg: 50,
      areaM2: 2.5,
      dimensions: { length_mm: 6000, width_mm: null, height_mm: null, diameter_mm: null },
    })
  })

  it('mostra o peso do insumo na lista', () => {
    const variants = [
      {
        id: 'v9',
        materialId: 'm1',
        materialName: 'Cimento',
        code: 'C1',
        description: null,
        unitOfMeasure: null,
        weight_kg: 50,
      },
    ]
    render(<InsumosModal {...baseProps()} variants={variants} />)
    expect(screen.getByText(/Peso: 50 kg/)).toBeInTheDocument()
  })

  it('cancela o formulário de novo insumo sem chamar onCreateVariant', async () => {
    const onCreateVariant = vi.fn()
    render(<InsumosModal {...baseProps()} onCreateVariant={onCreateVariant} />)

    await userEvent.click(screen.getByRole('button', { name: '+ Novo insumo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onCreateVariant).not.toHaveBeenCalled()
    expect(screen.queryByLabelText('Código')).not.toBeInTheDocument()
  })

  it('não mostra nada quando fechado', () => {
    render(<InsumosModal {...baseProps()} isOpen={false} />)
    expect(screen.queryByText('Insumos')).not.toBeInTheDocument()
  })

  it('chama onDeleteVariant ao clicar no ícone de excluir de um insumo', async () => {
    const onDeleteVariant = vi.fn()
    render(<InsumosModal {...baseProps()} onDeleteVariant={onDeleteVariant} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Excluir Cimento — CP-II — 50kg' }),
    )

    expect(onDeleteVariant).toHaveBeenCalledWith('v1')
  })

  it('desabilita os botões de excluir enquanto isDeleting é true', () => {
    render(<InsumosModal {...baseProps()} isDeleting />)

    expect(
      screen.getByRole('button', { name: 'Excluir Cimento — CP-II — 50kg' }),
    ).toBeDisabled()
  })

  it('mostra a unidade junto com o insumo quando cadastrada', () => {
    render(
      <InsumosModal
        {...baseProps()}
        variants={[
          {
            id: 'v1',
            materialId: 'm1',
            materialName: 'Cimento',
            code: 'CP-II',
            description: '50kg',
            unitOfMeasure: 'sc',
          },
        ]}
      />,
    )

    expect(screen.getByText('Cimento — CP-II — 50kg (sc)')).toBeInTheDocument()
  })
})
