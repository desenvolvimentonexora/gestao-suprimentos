import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'
import { translateMaterialNames } from '../_shared/ai-provider.ts'
import { MAX_NAMES_PER_REQUEST, missingTokens } from '../_shared/materialTranslation.ts'

// Sugere traduções (en/es) para nomes de material. Não grava nada: o front
// mostra as sugestões e a pessoa revisa/edita antes de salvar. Chave da IA só aqui.

interface Body {
  items?: { id: string; name: string }[]
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return jsonResponse({ error: 'Não autenticado.' }, 401)

    const callerClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: userData, error: userError } = await callerClient.auth.getUser()
    if (userError || !userData.user) return jsonResponse({ error: 'Não autenticado.' }, 401)

    const { items } = (await req.json()) as Body
    const valid = (items ?? []).filter((item) => item && typeof item.id === 'string' && item.name?.trim())
    if (valid.length === 0) return jsonResponse({ error: 'Nenhum material para traduzir.' }, 400)
    if (valid.length > MAX_NAMES_PER_REQUEST) {
      return jsonResponse({ error: `Envie no máximo ${MAX_NAMES_PER_REQUEST} materiais por vez.` }, 400)
    }

    const translations = await translateMaterialNames(valid.map((item) => ({ id: item.id, name: item.name.trim() })))

    const results = valid.map((item) => {
      const found = translations[item.id]
      if (!found) return { id: item.id, en: item.name, es: item.name, warning: 'missing' as const }
      const lost = [...new Set([...missingTokens(item.name, found.en), ...missingTokens(item.name, found.es)])]
      return { id: item.id, en: found.en, es: found.es, warning: lost.length > 0 ? ('tokens' as const) : null, lostTokens: lost }
    })
    return jsonResponse({ results }, 200)
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Erro desconhecido.' }, 500)
  }
})
