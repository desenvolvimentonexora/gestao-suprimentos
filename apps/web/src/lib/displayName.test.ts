import { describe, expect, it } from 'vitest'
import { getDisplayName, isTranslationStale } from './displayName'

const material = {
  name: 'PARAFUSO ZINCADO 1/4"X60',
  translate_enabled: true,
  name_i18n: { en: 'GALVANIZED SCREW 1/4"X60', es: '' },
}

describe('getDisplayName', () => {
  it('pt-BR mostra sempre o nome original', () => {
    expect(getDisplayName(material, 'pt-BR')).toBe(material.name)
  })
  it('usa a tradução quando habilitada e preenchida', () => {
    expect(getDisplayName(material, 'en')).toBe('GALVANIZED SCREW 1/4"X60')
  })
  it('cai para o original se a tradução do idioma estiver vazia', () => {
    expect(getDisplayName(material, 'es')).toBe(material.name)
  })
  it('ignora a tradução se translate_enabled for false', () => {
    expect(getDisplayName({ ...material, translate_enabled: false }, 'en')).toBe(
      material.name,
    )
  })
  it('categoria usa name_i18n do idioma', () => {
    expect(
      getDisplayName({ name: 'Engenharia', name_i18n: { en: 'Engineering' } }, 'en'),
    ).toBe('Engineering')
    expect(getDisplayName({ name: 'Engenharia', name_i18n: {} }, 'es')).toBe('Engenharia')
  })
})

describe('isTranslationStale', () => {
  it('detecta nome editado depois da tradução', () => {
    expect(
      isTranslationStale({ name: 'B', translate_enabled: true, name_i18n_source: 'A' }),
    ).toBe(true)
    expect(
      isTranslationStale({ name: 'A', translate_enabled: true, name_i18n_source: 'A' }),
    ).toBe(false)
    expect(
      isTranslationStale({ name: 'B', translate_enabled: false, name_i18n_source: 'A' }),
    ).toBe(false)
  })
})
