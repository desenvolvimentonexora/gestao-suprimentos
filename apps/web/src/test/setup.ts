import '@testing-library/jest-dom/vitest'
import '../core/i18n' // inicializa i18next em pt-BR para os componentes sob teste

import { vi } from 'vitest'

// Componentes de vários módulos usam useDisplayNames (consulta ao banco). Nos testes de
// componente vale o nome original, sem QueryClientProvider; o hook real tem teste próprio
// em core/materials/index.test.tsx (via vi.importActual).
vi.mock('../core/materials', () => ({
  useDisplayNames: () => ({
    material: (name: string) => name,
    category: (name: string) => name,
    description: (text: string) => text,
  }),
}))
