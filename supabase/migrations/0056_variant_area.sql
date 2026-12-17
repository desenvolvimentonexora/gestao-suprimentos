-- Área por unidade do insumo (material_variants), sempre guardada em metros quadrados.
-- O idioma só muda a exibição/entrada (m² em pt-BR e es, ft² em en): a conversão é feita no front.
-- RLS: material_variants já tem política por tenant; coluna nova herda.

alter table material_variants
  add column area_m2 numeric(12, 4) check (area_m2 is null or area_m2 >= 0);
