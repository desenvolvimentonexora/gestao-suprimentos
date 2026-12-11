import { i18n } from '../i18n'

interface AuthErrorLike {
  message: string
}

// Mensagem do Supabase Auth → chave de tradução.
const KNOWN_MESSAGES = {
  'Invalid login credentials': 'errors.invalidCredentials',
} as const

export function mapAuthErrorMessage(error: AuthErrorLike | null): string | null {
  if (!error) return null
  const key =
    KNOWN_MESSAGES[error.message as keyof typeof KNOWN_MESSAGES] ?? 'errors.generic'
  return i18n.t(key, { ns: 'auth' })
}
