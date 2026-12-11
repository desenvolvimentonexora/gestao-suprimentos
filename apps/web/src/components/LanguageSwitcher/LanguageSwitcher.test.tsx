import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LanguageSwitcher } from './LanguageSwitcher'

describe('LanguageSwitcher', () => {
  it('mostra os 3 idiomas, com o ativo marcado', () => {
    render(<LanguageSwitcher onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Português (Brasil)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Español' })).toHaveTextContent('ES')
  })

  it('avisa o idioma escolhido e ignora clique no idioma já ativo', async () => {
    const onChange = vi.fn()
    render(<LanguageSwitcher onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Português (Brasil)' }))
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(onChange).toHaveBeenCalledWith('en')
  })
})
