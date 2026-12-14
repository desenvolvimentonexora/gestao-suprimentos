import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { ExchangeRate } from '../../lib/currency'

// A Edge Function é pública (o login ainda não tem sessão): devolve as cotações
// e, se estiverem velhas (> 12 h), atualiza do Frankfurter antes. Falha de rede
// não derruba nada: sem cotação o sistema exibe os valores na moeda original.
export async function fetchExchangeRates(): Promise<ExchangeRate[]> {
  const { data, error } = await supabase.functions.invoke('exchange-rates')
  if (error) throw error
  return (data as { rates: ExchangeRate[] }).rates ?? []
}

export function useExchangeRates() {
  return useQuery({
    queryKey: ['exchange-rates'],
    queryFn: fetchExchangeRates,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  })
}
