import { supabase } from '../../lib/supabase'

export interface UserProfile {
  id: string
  tenantId: string
  fullName: string
  email: string
  /** Idioma escolhido pelo usuário (users.locale). */
  locale: string
}

export async function fetchCurrentUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('users')
    .select('id, tenant_id, full_name, email, locale')
    .eq('id', userId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  return {
    id: data.id,
    tenantId: data.tenant_id,
    fullName: data.full_name,
    email: data.email,
    locale: data.locale,
  }
}

/** Grava o idioma do próprio usuário (função set_my_locale; users não tem UPDATE direto). */
export async function updateMyLocale(locale: string): Promise<void> {
  const { error } = await supabase.rpc('set_my_locale', { p_locale: locale })
  if (error) throw error
}
