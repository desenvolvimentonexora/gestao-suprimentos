import { describe, expect, it } from 'vitest'
import { matchLocale, resolveLocale } from './locales'

describe('resolveLocale', () => {
  it('prioriza a escolha do usuário', () => {
    expect(
      resolveLocale({ userLocale: 'es', tenantDefault: 'en', browserLocale: 'pt-BR' }),
    ).toBe('es')
  })
  it('usa o padrão do tenant sem escolha do usuário', () => {
    expect(resolveLocale({ tenantDefault: 'en', browserLocale: 'es' })).toBe('en')
  })
  it('cai para o navegador e depois para pt-BR', () => {
    expect(resolveLocale({ browserLocale: 'es-MX' })).toBe('es')
    expect(resolveLocale({ browserLocale: 'fr-FR' })).toBe('pt-BR')
    expect(resolveLocale({})).toBe('pt-BR')
  })
  it('mapeia variantes regionais', () => {
    expect(matchLocale('pt')).toBe('pt-BR')
    expect(matchLocale('en-US')).toBe('en')
  })
})
