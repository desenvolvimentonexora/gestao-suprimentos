-- Dimensões do insumo (material_variants), sempre guardadas em milímetros.
-- O idioma só muda a exibição/entrada (mm em pt-BR e es, polegadas em en): a conversão é feita no front.
-- RLS: material_variants já tem política por tenant; colunas novas herdam.

alter table material_variants
  add column length_mm numeric(12, 3) check (length_mm is null or length_mm >= 0),
  add column width_mm numeric(12, 3) check (width_mm is null or width_mm >= 0),
  add column height_mm numeric(12, 3) check (height_mm is null or height_mm >= 0),
  add column diameter_mm numeric(12, 3) check (diameter_mm is null or diameter_mm >= 0);
