import { describe, expect, it } from 'vitest'
import { InvalidSettingsError, parseSettings } from './parseSettings'

describe('parseSettings', () => {
  it('converte uma linha válida de settings em um objeto tipado', () => {
    const row = {
      theme: { primary: '#3A7769' },
      brand: { name: 'Nexora', tagline: 'Sistema de Gestão Integrado' },
      vocabulary: { unit: 'Obra' },
      currency: 'BRL',
      modules: ['agenda-fornecedores'],
    }

    expect(parseSettings(row)).toEqual({
      theme: { primary: '#3A7769' },
      brand: { name: 'Nexora', tagline: 'Sistema de Gestão Integrado' },
      vocabulary: { unit: 'Obra' },
      currency: 'BRL',
      default_locale: 'pt-BR',
      modules: ['agenda-fornecedores'],
    })
  })

  it('aceita default_locale e assume pt-BR quando ausente', () => {
    const base = { theme: {}, brand: {}, vocabulary: {}, currency: 'BRL' }
    expect(parseSettings({ ...base, default_locale: 'es' }).default_locale).toBe('es')
    expect(parseSettings(base).default_locale).toBe('pt-BR')
    expect(() => parseSettings({ ...base, default_locale: 'fr' })).toThrow(
      InvalidSettingsError,
    )
  })

  it('assume lista vazia de módulos quando a coluna não vem preenchida', () => {
    const row = { theme: {}, brand: {}, vocabulary: {}, currency: 'BRL' }

    expect(parseSettings(row).modules).toEqual([])
  })

  it('lança InvalidSettingsError quando a moeda não tem 3 letras', () => {
    const row = { theme: {}, brand: {}, vocabulary: {}, currency: 'R$' }

    expect(() => parseSettings(row)).toThrow(InvalidSettingsError)
  })

  it('lança InvalidSettingsError quando vocabulary não é um mapa de strings', () => {
    const row = { theme: {}, brand: {}, vocabulary: { unit: 42 }, currency: 'BRL' }

    expect(() => parseSettings(row)).toThrow(InvalidSettingsError)
  })
})
