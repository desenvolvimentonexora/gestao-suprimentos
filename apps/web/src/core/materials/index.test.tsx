import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setLocale } from '../i18n'
const { useDisplayNames } = await vi.importActual<typeof import('./index')>('./index')

vi.mock('../../lib/supabase', () => {
  const rows: Record<string, unknown[]> = {
    materials: [
      {
        name: 'Parafuso',
        name_i18n: { en: 'Screw', es: 'Tornillo' },
        translate_enabled: true,
      },
      { name: 'Cimento', name_i18n: { en: 'Cement' }, translate_enabled: false },
    ],
    supply_categories: [
      { name: 'Serralheria', name_i18n: { en: 'Metalwork', es: 'Cerrajería' } },
    ],
  }
  return {
    supabase: {
      from: (table: string) => ({
        select: () => ({ is: () => Promise.resolve({ data: rows[table], error: null }) }),
      }),
    },
  }
})

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

afterEach(() => setLocale('pt-BR'))

describe('useDisplayNames', () => {
  it('em pt-BR devolve o nome original sem consultar', () => {
    const { result } = renderHook(() => useDisplayNames(), { wrapper })
    expect(result.current.material('Parafuso')).toBe('Parafuso')
  })

  it('em en traduz só material com tradução ativa e categoria curada; senão o original', async () => {
    await setLocale('en')
    const { result } = renderHook(() => useDisplayNames(), { wrapper })
    await waitFor(() => expect(result.current.material('Parafuso')).toBe('Screw'))
    expect(result.current.material('Cimento')).toBe('Cimento')
    expect(result.current.material('Desconhecido')).toBe('Desconhecido')
    expect(result.current.category('Serralheria')).toBe('Metalwork')
  })
})
