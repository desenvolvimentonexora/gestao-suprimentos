-- Internacionalização (pt-BR, en, es).
--  * users.locale: idioma escolhido pelo usuário (padrão do tenant vem de settings.default_locale).
--  * supply_categories.name_i18n: tradução curada das categorias (sem IA).
--  * materials.translate_enabled / name_i18n / name_i18n_source: tradução opcional por material.
--    "name" continua canônico (importação de SOL, casamento de PC do ERP); a tradução é só exibição.
--    name_i18n_source guarda o "name" usado na última tradução: name <> name_i18n_source = tradução desatualizada.
-- RLS: as tabelas já têm política por tenant; colunas novas herdam.

alter table users
  add column locale text not null default 'pt-BR'
  check (locale in ('pt-BR', 'en', 'es'));

-- Idioma padrão do tenant (antes do login e para usuários sem escolha própria).
alter table settings
  add column default_locale text not null default 'pt-BR'
  check (default_locale in ('pt-BR', 'en', 'es'));

alter table supply_categories add column name_i18n jsonb not null default '{}'::jsonb;

alter table materials
  add column translate_enabled boolean not null default false,
  add column name_i18n jsonb,
  add column name_i18n_source text;

-- Categorias existentes (identificadas pelo nome em português).
update supply_categories set name_i18n = '{"en": "Engineering", "es": "Ingeniería"}'::jsonb where name = 'Engenharia';
update supply_categories set name_i18n = '{"en": "Architecture", "es": "Arquitectura"}'::jsonb where name = 'Arquitetura';
update supply_categories set name_i18n = '{"en": "Metalwork", "es": "Cerrajería"}'::jsonb where name = 'Serralheria';
update supply_categories set name_i18n = '{"en": "Human Resources", "es": "Recursos Humanos"}'::jsonb where name = 'Recursos Humanos';
update supply_categories set name_i18n = '{"en": "Marketing", "es": "Marketing"}'::jsonb where name = 'Marketing';
update supply_categories set name_i18n = '{"en": "Finance", "es": "Finanzas"}'::jsonb where name = 'Financeiro';
update supply_categories set name_i18n = '{"en": "Information Technology", "es": "Tecnología de la Información"}'::jsonb where name = 'Tecnologia da Informação';
update supply_categories set name_i18n = '{"en": "Sales", "es": "Comercial"}'::jsonb where name = 'Comercial';

-- A tabela users não tem política de UPDATE para o próprio usuário: o idioma
-- é gravado por esta função, que só toca na linha de auth.uid().
create or replace function set_my_locale(p_locale text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_locale not in ('pt-BR', 'en', 'es') then
    raise exception 'Idioma inválido: %', p_locale;
  end if;
  update users set locale = p_locale, updated_at = now()
  where id = auth.uid() and deleted_at is null;
end;
$$;

revoke all on function set_my_locale(text) from public;
grant execute on function set_my_locale(text) to authenticated;
