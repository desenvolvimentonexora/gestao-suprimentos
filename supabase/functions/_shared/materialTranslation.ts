// Regras puras da tradução de nomes de material (sem rede) — testáveis em Deno.

export interface MaterialTranslation {
  en: string
  es: string
}

export const MAX_NAMES_PER_REQUEST = 50

// Trechos com dígito (medidas, códigos, volumes: 1/4"X60, 20L, 5, 1/2) precisam
// sair idênticos na tradução. Palavras sem dígito (DN, ZINCADO) ficam por conta
// do prompt e da revisão humana.
export function extractProtectedTokens(name: string): string[] {
  return (name.match(/[^\s()]*\d[^\s()]*/g) ?? []).map((token) => token.replace(/[.,;:]+$/, ''))
}

export function missingTokens(original: string, translated: string): string[] {
  return extractProtectedTokens(original).filter((token) => token !== '' && !translated.includes(token))
}

export function parseTranslationResponse(text: string): Record<string, MaterialTranslation> {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  const parsed = JSON.parse(fenced ? fenced[1] : text) as { items?: { id: string; en: string; es: string }[] }
  const result: Record<string, MaterialTranslation> = {}
  for (const item of parsed.items ?? []) {
    if (typeof item.id === 'string' && typeof item.en === 'string' && typeof item.es === 'string') {
      result[item.id] = { en: item.en.trim(), es: item.es.trim() }
    }
  }
  return result
}

export const MATERIAL_TRANSLATION_PROMPT = `Traduza nomes de materiais de suprimentos (construção, serralheria, indústria) do português do Brasil para inglês (en) e espanhol (es).

Regras:
- Preserve exatamente medidas, códigos, números, unidades e volumes (ex.: 1/4"X60, DN 1/2 X 5, 20L, CP-32, M10). Não converta unidades nem altere números.
- Traduza apenas o que tem equivalente técnico claro. Se houver dúvida, mantenha o termo original.
- Mantenha a mesma estrutura e a ordem das palavras do nome original sempre que possível.
- Não adicione explicações.

Responda apenas com JSON no formato {"items": [{"id": "...", "en": "...", "es": "..."}]}, um objeto por item recebido, com o mesmo id.`
