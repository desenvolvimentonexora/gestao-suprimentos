// Totais de peso, comprimento e área de uma lista de itens: quantidade × valor por unidade
// do insumo (weight_kg, length_mm, area_m2). Largura, altura e diâmetro não somam
// (somar não tem sentido físico). Itens sem o valor cadastrado ficam fora da soma e são
// contados em `covered`/`total`, para a tela avisar que o total é parcial.

export interface MeasureFields {
  /** Peso por unidade em kg, do cadastro do insumo. */
  weightKg?: number | null
  /** Comprimento por unidade em mm. */
  lengthMm?: number | null
  /** Área por unidade em m². */
  areaM2?: number | null
}

export interface MeasureItem extends MeasureFields {
  quantity: number
}

export interface MeasureTotal {
  /** Soma na unidade de gravação (kg, mm, m²). */
  value: number
  /** Itens que entraram na soma. */
  covered: number
  /** Itens da lista. */
  total: number
}

export interface MeasureTotals {
  weight: MeasureTotal | null
  length: MeasureTotal | null
  area: MeasureTotal | null
}

function sum(
  items: MeasureItem[],
  pick: (item: MeasureItem) => number | null | undefined,
): MeasureTotal | null {
  let value = 0
  let covered = 0
  for (const item of items) {
    const per = pick(item)
    if (per == null) continue
    value += item.quantity * per
    covered += 1
  }
  return covered === 0 ? null : { value, covered, total: items.length }
}

export function computeMeasureTotals(items: MeasureItem[]): MeasureTotals {
  return {
    weight: sum(items, (i) => i.weightKg),
    length: sum(items, (i) => i.lengthMm),
    area: sum(items, (i) => i.areaM2),
  }
}
