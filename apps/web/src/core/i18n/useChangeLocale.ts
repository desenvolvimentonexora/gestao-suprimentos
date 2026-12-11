import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateMyLocale } from '../auth'
import { i18n, setLocale } from './index'
import { DEFAULT_LOCALE, isLocale, type Locale } from './locales'

/**
 * Troca o idioma na hora (sem recarregar) e grava em users.locale.
 * Se a gravação falhar, volta ao idioma anterior.
 */
export function useChangeLocale() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (locale: Locale) => {
      await setLocale(locale)
      await updateMyLocale(locale)
    },
    onMutate: () => ({
      previous: isLocale(i18n.language) ? i18n.language : DEFAULT_LOCALE,
    }),
    onError: (_error, _locale, context) => {
      if (context) void setLocale(context.previous)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  })
}
