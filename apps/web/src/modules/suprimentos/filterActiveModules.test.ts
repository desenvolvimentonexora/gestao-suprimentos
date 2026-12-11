import { describe, expect, it } from 'vitest'
import { filterActiveModules } from './filterActiveModules'
import type { ModuleCardData } from '../registry'

const items: ModuleCardData[] = [
  {
    id: 'agenda-fornecedores',
    icon: (() => null) as never,
    status: 'disponivel',
    route: '/a',
  },
  { id: 'documentos', icon: (() => null) as never, status: 'disponivel', route: '/b' },
  { id: 'gerador-fretes', icon: (() => null) as never, status: 'beta' },
]

describe('filterActiveModules', () => {
  it('mantém um módulo com rota só se o id estiver na lista de módulos ativos', () => {
    const result = filterActiveModules(items, ['agenda-fornecedores'])
    expect(result.map((item) => item.id)).toEqual([
      'agenda-fornecedores',
      'gerador-fretes',
    ])
  })

  it('sempre mantém módulos sem rota (ainda não implementados), independente da lista ativa', () => {
    const result = filterActiveModules(items, [])
    expect(result.map((item) => item.id)).toEqual(['gerador-fretes'])
  })

  it('mostra todos os módulos com rota quando todos estão na lista ativa', () => {
    const result = filterActiveModules(items, ['agenda-fornecedores', 'documentos'])
    expect(result.map((item) => item.id)).toEqual([
      'agenda-fornecedores',
      'documentos',
      'gerador-fretes',
    ])
  })
})
