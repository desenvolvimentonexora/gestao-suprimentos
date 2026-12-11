import { describe, expect, it } from 'vitest'
import { resources } from './index'

function flatten(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flatten(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  )
}

describe('paridade de traduções', () => {
  const base = resources['pt-BR']
  for (const locale of ['en', 'es'] as const) {
    it(`${locale} tem exatamente as mesmas chaves do pt-BR`, () => {
      for (const ns of Object.keys(base) as (keyof typeof base)[]) {
        const expected = flatten(base[ns]).sort()
        const actual = flatten(resources[locale][ns]).sort()
        expect(actual, `namespace ${ns}`).toEqual(expected)
      }
    })
  }
})
