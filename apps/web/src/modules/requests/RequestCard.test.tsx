import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RequestCard } from './RequestCard'
import type { RequestRow } from './types'

const baseRequest: RequestRow = {
  id: 'r1',
  unitId: 'u1',
  unitName: 'Depósito Simões Filho',
  status: 'open',
  neededBy: '2026-09-18',
  externalRef: '1243',
  sequenceNumber: 42,
  createdAt: '2026-09-10T00:00:00Z',
  subjectCategory: null,
  notes: null,
  negotiatorId: null,
  negotiatorName: null,
  negotiatingStartedAt: null,
  dispatchBlockedReason: null,
  quotationsCount: 0,
  items: [
    {
      id: 'i1',
      materialId: 'm1',
      materialName: 'Cimento CP-II',
      materialCode: '1023',
      materialDescription: 'Cimento CP-II 50kg saco',
      quantity: 10,
      unitOfMeasure: 'saco',
      statusCode: 'OK',
      authorizedAt: '2026-09-11',
      pendente: false,
      motivoPendencia: null,
    },
    {
      id: 'i2',
      materialId: 'm2',
      materialName: 'Areia',
      materialCode: null,
      materialDescription: null,
      quantity: 5,
      unitOfMeasure: 'm³',
      statusCode: null,
      authorizedAt: null,
      pendente: false,
      motivoPendencia: null,
    },
  ],
}

function baseProps() {
  return {
    request: baseRequest,
    today: new Date('2026-09-15T12:00:00'),
    onEditRequest: vi.fn(),
    onDispatch: vi.fn(),
    onCancelRequest: vi.fn(),
    onNegotiateDirectly: vi.fn(),
    onUpdateNotes: vi.fn(),
    onRetryDispatch: vi.fn(),
    isRetryingDispatch: false,
    onOpenAttachments: vi.fn(),
  }
}

describe('RequestCard', () => {
  it('nunca exibe o uuid da requisição — usa "SOL {sequência}" quando não há número externo', () => {
    render(
      <RequestCard {...baseProps()} request={{ ...baseRequest, externalRef: null }} />,
    )
    expect(screen.getByText('SOL 42')).toBeInTheDocument()
    expect(screen.queryByText('r1')).not.toBeInTheDocument()
  })

  it('mostra os dados do cabeçalho, incluindo o badge de prazo restante', () => {
    render(<RequestCard {...baseProps()} />)
    expect(screen.getByText('1243')).toBeInTheDocument()
    expect(screen.getByText('Depósito Simões Filho')).toBeInTheDocument()
    expect(screen.getByText('2 itens')).toBeInTheDocument()
    expect(screen.getByText('3 dias restantes')).toBeInTheDocument()
  })

  it('mostra o badge de atraso quando o prazo já venceu', () => {
    render(
      <RequestCard
        {...baseProps()}
        request={{ ...baseRequest, neededBy: '2026-09-10' }}
      />,
    )
    expect(screen.getByText('5 dias atrasada')).toBeInTheDocument()
  })

  it('borda lateral em âmbar quando o badge é de prazo restante, igual à cor do badge', () => {
    render(<RequestCard {...baseProps()} />)
    expect(screen.getByTestId('request-card-r1').className).toContain(
      'border-l-amber-500',
    )
  })

  it('borda lateral em vermelho quando o badge é de atraso, igual à cor do badge', () => {
    render(
      <RequestCard
        {...baseProps()}
        request={{ ...baseRequest, neededBy: '2026-09-10' }}
      />,
    )
    expect(screen.getByTestId('request-card-r1').className).toContain('border-l-red-500')
  })

  it('borda lateral neutra quando não há prazo definido (sem badge)', () => {
    render(<RequestCard {...baseProps()} request={{ ...baseRequest, neededBy: null }} />)
    const className = screen.getByTestId('request-card-r1').className
    expect(className).toContain('border-l-line')
    expect(className).not.toContain('border-l-amber-500')
    expect(className).not.toContain('border-l-red-500')
  })

  it('não mostra a expansão por padrão', () => {
    render(<RequestCard {...baseProps()} />)
    expect(screen.queryByText('1023')).not.toBeInTheDocument()
  })

  it('chama onOpenAttachments ao clicar no ícone de pasta, sem expandir o card', async () => {
    const user = userEvent.setup()
    const onOpenAttachments = vi.fn()
    render(<RequestCard {...baseProps()} onOpenAttachments={onOpenAttachments} />)

    await user.click(screen.getByRole('button', { name: 'Ver arquivos de 1243' }))

    expect(onOpenAttachments).toHaveBeenCalledWith('r1')
    expect(screen.queryByText('1023')).not.toBeInTheDocument()
  })

  it('expande ao clicar no corpo do card, mostrando itens e observação', async () => {
    const user = userEvent.setup()
    render(<RequestCard {...baseProps()} />)

    await user.click(screen.getByText('1243'))

    expect(screen.getByText('1023')).toBeInTheDocument()
    expect(screen.getByText('Areia')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Adicionar observação...')).toBeInTheDocument()
  })

  it('mostra o código do material na coluna Insumo-Sub, com o nome como reserva sem código', async () => {
    const user = userEvent.setup()
    render(<RequestCard {...baseProps()} />)
    await user.click(screen.getByText('1243'))

    expect(screen.getByText('1023')).toBeInTheDocument()
    expect(screen.getByText('Areia')).toBeInTheDocument()
  })

  it('mostra a descrição do material na coluna Especificação, ou "—" quando não há', async () => {
    const user = userEvent.setup()
    render(<RequestCard {...baseProps()} />)
    await user.click(screen.getByText('1243'))

    expect(screen.getByText('Cimento CP-II 50kg saco')).toBeInTheDocument()
    const areiaRow = screen.getByText('Areia').closest('tr')
    expect(areiaRow?.textContent).toContain('—')
  })

  it('mostra a referência formatada de cada item na expansão', async () => {
    const user = userEvent.setup()
    render(<RequestCard {...baseProps()} />)
    await user.click(screen.getByText('1243'))

    expect(screen.getByText('1243/001')).toBeInTheDocument()
    expect(screen.getByText('1243/002')).toBeInTheDocument()
  })

  it('recolhe ao clicar novamente no corpo do card', async () => {
    const user = userEvent.setup()
    render(<RequestCard {...baseProps()} />)

    await user.click(screen.getByText('1243'))
    expect(screen.getByText('1023')).toBeInTheDocument()

    await user.click(screen.getByText('1243'))
    expect(screen.queryByText('1023')).not.toBeInTheDocument()
  })

  it('mostra Editar/Cancelar só no rodapé expandido, não no cabeçalho fechado', () => {
    render(<RequestCard {...baseProps()} />)
    expect(
      screen.queryByRole('button', { name: /editar requisição/i }),
    ).not.toBeInTheDocument()
  })

  it('chama onEditRequest ao clicar em Editar no rodapé expandido', async () => {
    const user = userEvent.setup()
    const onEditRequest = vi.fn()
    render(<RequestCard {...baseProps()} onEditRequest={onEditRequest} />)
    await user.click(screen.getByText('1243'))

    await user.click(screen.getByRole('button', { name: /editar requisição/i }))

    expect(onEditRequest).toHaveBeenCalledWith('r1')
  })

  it('chama onUpdateNotes ao sair do campo de observação', async () => {
    const user = userEvent.setup()
    const onUpdateNotes = vi.fn()
    render(<RequestCard {...baseProps()} onUpdateNotes={onUpdateNotes} />)
    await user.click(screen.getByText('1243'))

    await user.type(
      screen.getByPlaceholderText('Adicionar observação...'),
      'Confirmar com o fornecedor',
    )
    await user.tab()

    expect(onUpdateNotes).toHaveBeenCalledWith('r1', 'Confirmar com o fornecedor')
  })

  it('chama onDispatch ao clicar em Disparar SOL na expansão', async () => {
    const user = userEvent.setup()
    const onDispatch = vi.fn()
    render(<RequestCard {...baseProps()} onDispatch={onDispatch} />)
    await user.click(screen.getByText('1243'))

    await user.click(screen.getByRole('button', { name: 'Disparar SOL' }))

    expect(onDispatch).toHaveBeenCalledWith('r1')
  })

  it('não mostra o atalho de negociar quando não há cotações', async () => {
    const user = userEvent.setup()
    render(<RequestCard {...baseProps()} />)
    await user.click(screen.getByText('1243'))

    expect(screen.queryByText(/negociação/i)).not.toBeInTheDocument()
  })

  it('não mostra o atalho de negociar com menos de 3 cotações recebidas', async () => {
    const user = userEvent.setup()
    render(
      <RequestCard {...baseProps()} request={{ ...baseRequest, quotationsCount: 2 }} />,
    )
    await user.click(screen.getByText('1243'))

    expect(screen.queryByText(/negociação/i)).not.toBeInTheDocument()
  })

  it('mostra e aciona o atalho de negociar a partir de 3 cotações recebidas', async () => {
    const user = userEvent.setup()
    const onNegotiateDirectly = vi.fn()
    render(
      <RequestCard
        {...baseProps()}
        request={{ ...baseRequest, quotationsCount: 3 }}
        onNegotiateDirectly={onNegotiateDirectly}
      />,
    )
    await user.click(screen.getByText('1243'))

    const button = screen.getByRole('button', { name: /tenho 3 orçamentos/i })
    await user.click(button)

    expect(onNegotiateDirectly).toHaveBeenCalledWith('r1')
  })

  it('mostra o motivo do bloqueio e o botão de tentar de novo quando o despacho automático falhou', () => {
    render(
      <RequestCard
        {...baseProps()}
        request={{
          ...baseRequest,
          status: 'released_to_dispatch',
          dispatchBlockedReason: 'Sem fornecedor cadastrado para: Cimento CP-32',
        }}
      />,
    )
    expect(
      screen.getByText('Sem fornecedor cadastrado para: Cimento CP-32'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /tentar disparo automático novamente/i }),
    ).toBeInTheDocument()
  })

  it('não mostra o banner de bloqueio quando não há motivo', () => {
    render(
      <RequestCard
        {...baseProps()}
        request={{ ...baseRequest, dispatchBlockedReason: null }}
      />,
    )
    expect(
      screen.queryByRole('button', { name: /tentar disparo automático novamente/i }),
    ).not.toBeInTheDocument()
  })

  it('chama onRetryDispatch ao clicar em tentar disparo automático novamente', async () => {
    const user = userEvent.setup()
    const onRetryDispatch = vi.fn()
    render(
      <RequestCard
        {...baseProps()}
        onRetryDispatch={onRetryDispatch}
        request={{
          ...baseRequest,
          status: 'released_to_dispatch',
          dispatchBlockedReason: 'Sem fornecedor cadastrado para: Cimento CP-32',
        }}
      />,
    )
    await user.click(
      screen.getByRole('button', { name: /tentar disparo automático novamente/i }),
    )
    expect(onRetryDispatch).toHaveBeenCalledWith('r1')
  })

  it('desabilita o botão de retry e muda o texto enquanto uma tentativa está em andamento', () => {
    render(
      <RequestCard
        {...baseProps()}
        isRetryingDispatch
        request={{
          ...baseRequest,
          status: 'released_to_dispatch',
          dispatchBlockedReason: 'Sem fornecedor cadastrado para: Cimento CP-32',
        }}
      />,
    )
    const button = screen.getByRole('button', { name: /tentando de novo/i })
    expect(button).toBeDisabled()
  })
})
