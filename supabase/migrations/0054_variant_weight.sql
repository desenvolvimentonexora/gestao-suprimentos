-- Peso por unidade do insumo (material_variants), sempre guardado em quilogramas.
-- O idioma só muda a exibição/entrada (kg em pt-BR e es, lb em en): a conversão é feita no front.
-- RLS: material_variants já tem política por tenant; coluna nova herda.

alter table material_variants
  add column weight_kg numeric(12, 4) check (weight_kg is null or weight_kg >= 0);
