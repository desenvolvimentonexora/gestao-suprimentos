import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'
import { isStale, PAIRS, parseSeries, seriesUrl, type RateRow } from './logic.ts'

// Função PÚBLICA (a faixa de cotações aparece no login, antes de haver sessão).
// Devolve as cotações guardadas e, se estiverem velhas (> 12 h), busca antes no
// Frankfurter e grava. Dado de mercado, igual para todos os clientes; só lê/atualiza
// exchange_rates. A escrita usa service_role e nunca é exposta ao chamador.

const COLUMNS = 'base_currency, quote_currency, rate, previous_rate, rate_date, fetched_at'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { data: current, error } = await adminClient.from('exchange_rates').select(COLUMNS)
    if (error) throw error
    let rows = (current ?? []) as RateRow[]

    const now = new Date()
    if (isStale(rows, now)) {
      let refreshed = false
      for (const pair of PAIRS) {
        try {
          const response = await fetch(seriesUrl(pair.base, pair.quote, now))
          if (!response.ok) continue
          const parsed = parseSeries(await response.json(), pair.quote)
          if (!parsed) continue
          const { error: upsertError } = await adminClient.from('exchange_rates').upsert(
            {
              base_currency: pair.base,
              quote_currency: pair.quote,
              rate: parsed.rate,
              previous_rate: parsed.previousRate,
              rate_date: parsed.rateDate,
              source: 'frankfurter',
              fetched_at: now.toISOString(),
              updated_at: now.toISOString(),
            },
            { onConflict: 'base_currency,quote_currency' },
          )
          if (!upsertError) refreshed = true
        } catch {
          // Provedor fora do ar: mantém a última taxa guardada.
        }
      }
      if (refreshed) {
        const { data: fresh, error: freshError } = await adminClient.from('exchange_rates').select(COLUMNS)
        if (freshError) throw freshError
        rows = (fresh ?? []) as RateRow[]
      }
    }

    return jsonResponse({ rates: rows }, 200)
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Erro desconhecido.' }, 500)
  }
})
