import { useEffect, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { Spinner } from '../components'
import {
  fetchCurrentUserProfile,
  getSession,
  onAuthStateChange,
  signOut,
} from '../core/auth'
import { useSettings, type Brand } from '../core/config'
import { applyTheme } from '../core/theme'
import { isLocale, resolveLocale, setLocale, setTenantDefaultLocale } from '../core/i18n'
import { useExchangeRates } from '../core/currency'
import { configureCurrency } from '../lib/currency'
import { getTenant } from '../core/tenant'
import { useUserPermissions } from '../core/permissions'
import { HomePage } from '../modules/home/HomePage'
import { usePendingWorkSummary } from '../modules/home/queries'
import { SuprimentosPage } from '../modules/suprimentos/SuprimentosPage'
import { AgendaFornecedoresPage } from '../modules/suppliers/AgendaFornecedoresPage'
import { UnitsPage } from '../modules/units/UnitsPage'
import { AnaliseSolicitacoesPage } from '../modules/requests/AnaliseSolicitacoesPage'
import { DisparoSolicitacoesPage } from '../modules/requests/DisparoSolicitacoesPage'
import { RequestDocumentsPage } from '../modules/requests/RequestDocumentsPage'
import { EmNegociacaoPage } from '../modules/quotations/EmNegociacaoPage'
import { ComparisonPage } from '../modules/comparisons/ComparisonPage'
import { DeliveryCalendarPage } from '../modules/deliveries/DeliveryCalendarPage'
import { AdminPage } from '../modules/admin/AdminPage'
import { AppShell } from './AppShell'
import { LoginPage } from './LoginPage'

function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    getSession().then(setSession)
    return onAuthStateChange(setSession)
  }, [])

  return session
}

function useSignOutHandler() {
  const navigate = useNavigate()
  return async () => {
    await signOut()
    navigate('/login', { replace: true })
  }
}

function RequireSession({
  session,
  children,
}: {
  session: Session | null
  children: ReactNode
}) {
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequireAdmin({ isAdmin, children }: { isAdmin: boolean; children: ReactNode }) {
  if (!isAdmin) return <Navigate to="/" replace />
  return <>{children}</>
}

function LoginRoute({ brand }: { brand: Brand }) {
  const navigate = useNavigate()
  return (
    <LoginPage brand={brand} onLoginSuccess={() => navigate('/', { replace: true })} />
  )
}

function HomeRoute({
  fullName,
  tenantId,
  userId,
  isAdmin,
}: {
  fullName: string
  tenantId: string
  userId: string
  isAdmin: boolean
}) {
  const handleSignOut = useSignOutHandler()
  const pendingWorkQuery = usePendingWorkSummary()
  return (
    <HomePage
      fullName={fullName}
      onSignOut={handleSignOut}
      tenantId={tenantId}
      userId={userId}
      isAdmin={isAdmin}
      pendingWork={pendingWorkQuery.data}
    />
  )
}

function SuprimentosRoute({
  fullName,
  tenantId,
  userId,
  isAdmin,
}: {
  fullName: string
  tenantId: string
  userId: string
  isAdmin: boolean
}) {
  const handleSignOut = useSignOutHandler()
  return (
    <SuprimentosPage
      fullName={fullName}
      onSignOut={handleSignOut}
      tenantId={tenantId}
      userId={userId}
      isAdmin={isAdmin}
    />
  )
}

function AgendaFornecedoresRoute({
  tenantId,
  userId,
}: {
  tenantId: string
  userId: string
}) {
  return <AgendaFornecedoresPage tenantId={tenantId} userId={userId} />
}

function UnitsRoute({ tenantId }: { tenantId: string }) {
  return <UnitsPage tenantId={tenantId} />
}

function AnaliseSolicitacoesRoute({
  tenantId,
  userId,
}: {
  tenantId: string
  userId: string
}) {
  return <AnaliseSolicitacoesPage tenantId={tenantId} userId={userId} />
}

function DisparoSolicitacoesRoute({ tenantId }: { tenantId: string }) {
  return <DisparoSolicitacoesPage tenantId={tenantId} />
}

function ComparisonRoute({ tenantId, userId }: { tenantId: string; userId: string }) {
  return <ComparisonPage tenantId={tenantId} userId={userId} />
}

function DeliveryCalendarRoute({
  tenantId,
  userId,
}: {
  tenantId: string
  userId: string
}) {
  return <DeliveryCalendarPage tenantId={tenantId} userId={userId} />
}

function AdminRoute({ tenantId }: { tenantId: string }) {
  return <AdminPage tenantId={tenantId} />
}

function ProtectedLayout({
  userName,
  tenantId,
  userId,
  isAdmin,
}: {
  userName: string
  tenantId: string
  userId: string
  isAdmin: boolean
}) {
  const handleSignOut = useSignOutHandler()

  return (
    <AppShell
      userName={userName}
      tenantId={tenantId}
      userId={userId}
      isAdmin={isAdmin}
      onSignOut={handleSignOut}
    >
      <Outlet />
    </AppShell>
  )
}

function FullScreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner />
    </div>
  )
}

export function AppRoot() {
  const tenantQuery = useQuery({ queryKey: ['tenant'], queryFn: getTenant })
  const tenant = tenantQuery.data

  const settingsQuery = useSettings(tenant?.tenantId)
  const ratesQuery = useExchangeRates()

  useEffect(() => {
    if (settingsQuery.data) applyTheme(settingsQuery.data.theme)
  }, [settingsQuery.data])

  const session = useSession()

  const profileQuery = useQuery({
    queryKey: ['profile', session?.user.id],
    queryFn: () => fetchCurrentUserProfile(session!.user.id),
    enabled: Boolean(session),
  })

  // Idioma: escolha do usuário → padrão do tenant → navegador → pt-BR.
  // Sem sessão (tela de login) vale o padrão do tenant.
  const userLocale = profileQuery.data?.locale
  const tenantDefaultLocale = settingsQuery.data?.default_locale
  useEffect(() => {
    if (isLocale(tenantDefaultLocale)) setTenantDefaultLocale(tenantDefaultLocale)
  }, [tenantDefaultLocale])

  useEffect(() => {
    void setLocale(
      resolveLocale({
        userLocale,
        tenantDefault: tenantDefaultLocale,
        browserLocale: navigator.language,
      }),
    )
  }, [userLocale, tenantDefaultLocale])

  // Moeda de exibição do tenant (valores gravados em BRL; converte pela cotação). Configurado
  // no render, antes dos filhos, e idempotente; o redesenho vem da chegada dos dados.
  configureCurrency(settingsQuery.data?.currency, ratesQuery.data)

  const permissionsQuery = useUserPermissions(session?.user.id ?? null)
  const isAdmin = (permissionsQuery.data ?? []).includes('admin.full_access')

  if (
    tenantQuery.isPending ||
    (tenant && settingsQuery.isPending) ||
    session === undefined
  ) {
    return <FullScreenSpinner />
  }

  if (tenantQuery.isError || !tenant) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-ink-muted">
        Não foi possível identificar o cliente para este endereço. Verifique a URL ou
        entre em contato com o suporte.
      </div>
    )
  }

  const userName = profileQuery.data?.fullName ?? ''
  const brand = settingsQuery.data?.brand ?? {}

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={session ? <Navigate to="/" replace /> : <LoginRoute brand={brand} />}
        />
        <Route
          path="/"
          element={
            <RequireSession session={session ?? null}>
              <HomeRoute
                fullName={userName}
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
                isAdmin={isAdmin}
              />
            </RequireSession>
          }
        />
        <Route
          path="/suprimentos"
          element={
            <RequireSession session={session ?? null}>
              <SuprimentosRoute
                fullName={userName}
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
                isAdmin={isAdmin}
              />
            </RequireSession>
          }
        />
        <Route
          element={
            <RequireSession session={session ?? null}>
              <ProtectedLayout
                userName={userName}
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
                isAdmin={isAdmin}
              />
            </RequireSession>
          }
        >
          <Route
            path="/suprimentos/agenda-fornecedores"
            element={
              <AgendaFornecedoresRoute
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
              />
            }
          />
          <Route
            path="/suprimentos/unidades"
            element={<UnitsRoute tenantId={tenant.tenantId} />}
          />
          <Route
            path="/suprimentos/analise-solicitacoes"
            element={
              <AnaliseSolicitacoesRoute
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
              />
            }
          />
          <Route
            path="/suprimentos/disparo-solicitacoes"
            element={<DisparoSolicitacoesRoute tenantId={tenant.tenantId} />}
          />
          <Route path="/suprimentos/documentos" element={<RequestDocumentsPage />} />
          <Route path="/suprimentos/em-negociacao" element={<EmNegociacaoPage />} />
          <Route
            path="/suprimentos/equalizacao"
            element={
              <ComparisonRoute
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
              />
            }
          />
          <Route
            path="/suprimentos/entregas"
            element={
              <DeliveryCalendarRoute
                tenantId={tenant.tenantId}
                userId={session?.user.id ?? ''}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAdmin isAdmin={isAdmin}>
                <AdminRoute tenantId={tenant.tenantId} />
              </RequireAdmin>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
