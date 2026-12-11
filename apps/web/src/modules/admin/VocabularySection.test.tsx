import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { VocabularySection } from './VocabularySection'

const flat = { unit: 'Obra', request: 'SOL' }

describe('VocabularySection', () => {
  it('pré-preenche com as sobrescritas do idioma; formato antigo vale como pt-BR', () => {
    render(<VocabularySection vocabulary={flat} onSave={vi.fn()} isSaving={false} />)
    expect(screen.getByLabelText('Unidade')).toHaveValue('Obra')
    expect(screen.getByLabelText('Requisição / SOL')).toHaveValue('SOL')
    expect(screen.getByLabelText('Fornecedor')).toHaveValue('')
    expect(screen.getByLabelText('Fornecedor')).toHaveAttribute(
      'placeholder',
      'Fornecedor',
    )
  })

  it('edita por idioma e grava só o que foi sobrescrito', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<VocabularySection vocabulary={flat} onSave={onSave} isSaving={false} />)

    await user.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByLabelText('Unidade')).toHaveValue('')
    expect(screen.getByLabelText('Unidade')).toHaveAttribute('placeholder', 'Unit')
    await user.type(screen.getByLabelText('Unidade'), 'Site')
    await user.click(screen.getByRole('button', { name: /salvar vocabulário/i }))

    expect(onSave).toHaveBeenCalledWith({
      'pt-BR': { unit: 'Obra', request: 'SOL' },
      en: { unit: 'Site' },
    })
  })

  it('desabilita o botão salvar enquanto está salvando', () => {
    render(<VocabularySection vocabulary={flat} onSave={vi.fn()} isSaving />)
    expect(screen.getByRole('button', { name: /salvar vocabulário/i })).toBeDisabled()
  })
})
