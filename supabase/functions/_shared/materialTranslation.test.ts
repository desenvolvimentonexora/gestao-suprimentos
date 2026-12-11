import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { extractProtectedTokens, missingTokens, parseTranslationResponse } from './materialTranslation.ts'

Deno.test('extractProtectedTokens captura medidas e códigos', () => {
  assertEquals(extractProtectedTokens('Parafuso 1/4"X60 ZINCADO'), ['1/4"X60'])
  assertEquals(extractProtectedTokens('Tubo DN 1/2 X 5'), ['1/2', '5'])
  assertEquals(extractProtectedTokens('Tinta 20L'), ['20L'])
})

Deno.test('missingTokens acusa número alterado', () => {
  assertEquals(missingTokens('Parafuso 1/4"X60', 'Screw 1/4"X60'), [])
  assertEquals(missingTokens('Parafuso 1/4"X60', 'Screw 6.35 mm X 60'), ['1/4"X60'])
})

Deno.test('parseTranslationResponse aceita cerca de código e ignora itens inválidos', () => {
  const out = parseTranslationResponse('```json\n{"items":[{"id":"a","en":" Screw ","es":"Tornillo"},{"id":"b"}]}\n```')
  assertEquals(out, { a: { en: 'Screw', es: 'Tornillo' } })
})
