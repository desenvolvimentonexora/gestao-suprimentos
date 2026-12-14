-- Tradução opcional da descrição do insumo (material_variants), no mesmo desenho de materials (0051).
-- "description" continua canônica (importação de SOL, casamento de PC do ERP, código do insumo);
-- a tradução é só exibição. description_i18n_source guarda a descrição usada na última tradução:
-- description <> description_i18n_source = tradução desatualizada.
-- RLS: material_variants já tem política por tenant; colunas novas herdam.

alter table material_variants
  add column translate_enabled boolean not null default false,
  add column description_i18n jsonb,
  add column description_i18n_source text;

-- A exibição busca só os insumos com tradução ativa.
create index material_variants_translate_enabled_idx
  on material_variants (tenant_id)
  where translate_enabled and deleted_at is null;
