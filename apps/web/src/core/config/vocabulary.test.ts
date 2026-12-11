import { describe, expect, it } from 'vitest'
import { getVocabularyOverrides } from './vocabulary'

describe('getVocabularyOverrides', () => {
  it('formato antigo plano vale só como pt-BR', () => {
    expect(getVocabularyOverrides({ unit: 'Obra' }, 'pt-BR')).toEqual({ unit: 'Obra' })
    expect(getVocabularyOverrides({ unit: 'Obra' }, 'en')).toEqual({})
  })
  it('formato por idioma, sem cair em texto de outro idioma', () => {
    const raw = { 'pt-BR': { unit: 'Obra' }, en: { unit: 'Site' } }
    expect(getVocabularyOverrides(raw, 'en')).toEqual({ unit: 'Site' })
    expect(getVocabularyOverrides(raw, 'es')).toEqual({})
  })
  it('sem vocabulário retorna vazio', () => {
    expect(getVocabularyOverrides(undefined, 'en')).toEqual({})
  })
})
