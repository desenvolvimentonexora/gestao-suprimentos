-- Moeda de exibição e cotações de câmbio.
--  * Valores continuam gravados em BRL (ERP). settings.currency define só a moeda de EXIBIÇÃO;
--    o front converte pela taxa mais recente de exchange_rates.
--  * exchange_rates é dado público de referência (cotação de mercado), igual para todos os
--    clientes: por isso não tem tenant_id (exceção consciente à regra do CLAUDE.md §9) e é
--    legível por anon (a faixa de cotações aparece na tela de login). Escrita só via Edge
--    Function com service_role (nenhuma política de insert/update).

create table exchange_rates (
  id uuid primary key default gen_random_uuid(),
  base_currency text not null check (base_currency in ('BRL', 'EUR', 'USD')),
  quote_currency text not null check (quote_currency in ('BRL', 'EUR', 'USD')),
  -- 1 unidade da base vale "rate" unidades da cotação (ex.: base USD, cotação BRL, 5.76).
  rate numeric(18, 8) not null check (rate > 0),
  previous_rate numeric(18, 8) check (previous_rate > 0),
  rate_date date not null,
  source text not null default 'frankfurter',
  fetched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (base_currency <> quote_currency),
  unique (base_currency, quote_currency)
);

alter table exchange_rates enable row level security;

create policy exchange_rates_read on exchange_rates
  for select to anon, authenticated
  using (true);

-- Moeda de exibição do tenant limitada às suportadas.
alter table settings
  add constraint settings_currency_supported check (currency in ('BRL', 'EUR', 'USD'));
