import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MeasureTotals } from './MeasureTotals'

describe('MeasureTotals', () => {
  it('mostra peso e área somados e avisa quando o total é parcial', () => {
    render(
      <MeasureTotals
        items={[
          { quantity: 10, weightKg: 2, areaM2: 1.5 },
          { quantity: 4, weightKg: 0.5 },
          { quantity: 1 },
        ]}
      />,
    )
    expect(screen.getByText('22 kg')).toBeInTheDocument()
    expect(screen.getByText('15 m²')).toBeInTheDocument()
    expect(screen.getByText('(2 de 3 itens com dado)')).toBeInTheDocument()
    expect(screen.getByText('(1 de 3 itens com dado)')).toBeInTheDocument()
    expect(screen.queryByText(/Comprimento total/)).not.toBeInTheDocument()
  })

  it('não renderiza nada quando nenhum item tem medida', () => {
    const { container } = render(<MeasureTotals items={[{ quantity: 3 }]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
