import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useExchangeRates } from '../core/currency'
import {
  Button,
  CurrencyTicker,
  Input,
  LanguageSwitcher,
  PasswordInput,
} from '../components'
import { setLocale } from '../core/i18n'
import { resetPasswordForEmail, signInWithPassword } from '../core/auth'
import type { Brand } from '../core/config'

export interface LoginPageProps {
  brand: Brand
  onLoginSuccess: () => void
}

const UPPER_LABEL = 'text-xs uppercase tracking-wide text-ink-muted'

// Os schemas recebem t para que as mensagens de erro acompanhem o idioma ativo.
type TFn = (
  key: 'errors.emailRequired' | 'errors.emailInvalid' | 'errors.passwordRequired',
) => string

const makeEmailSchema = (t: TFn) =>
  z.string().min(1, t('errors.emailRequired')).email(t('errors.emailInvalid'))

const makeLoginSchema = (t: TFn) =>
  z.object({
    email: makeEmailSchema(t),
    password: z.string().min(1, t('errors.passwordRequired')),
  })

const makeForgotPasswordSchema = (t: TFn) => z.object({ email: makeEmailSchema(t) })

type LoginFormValues = z.infer<ReturnType<typeof makeLoginSchema>>

type ForgotPasswordFormValues = z.infer<ReturnType<typeof makeForgotPasswordSchema>>

function LoginPanel({ brand }: { brand: Brand }) {
  return (
    <div className="relative flex flex-col sm:w-[70%]">
      <div className="flex flex-col items-start gap-2 bg-bg py-10 pl-16 pr-8">
        <div className="flex items-center gap-3">
          <img
            src="/assets/icon-nexora.png"
            alt=""
            aria-hidden="true"
            className="-ml-[13px] h-28 w-auto max-w-full object-contain"
          />
          <img
            src={brand.logoUrl}
            alt={brand.name ?? ''}
            className="h-20 w-auto max-w-full object-contain"
          />
        </div>
        {brand.subtitle && <p className="text-base text-ink-muted">{brand.subtitle}</p>}
      </div>
      <div className="flex flex-1 flex-col items-start justify-center gap-8 bg-gradient-to-t from-primary-dark to-primary py-10 pl-16 pr-8 text-on-primary">
        <p className="max-w-sm text-left text-4xl font-semibold">{brand.tagline}</p>
        <img
          src="/assets/skyline.svg"
          alt=""
          className="hidden w-full max-w-xl"
          aria-hidden="true"
        />
      </div>

      <img
        src="/assets/conexoes.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-20 top-0 hidden h-full w-auto max-w-md object-contain object-[right_25%] sm:block"
      />
    </div>
  )
}

function LoginForm({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const { t } = useTranslation('auth')
  const loginSchema = useMemo(() => makeLoginSchema(t), [t])
  const [authError, setAuthError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(values: LoginFormValues) {
    setAuthError(null)
    const { session, errorMessage } = await signInWithPassword(
      values.email,
      values.password,
    )
    if (errorMessage) {
      setAuthError(errorMessage)
      return
    }
    if (session) onLoginSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <Input
        label={t('login.email')}
        type="email"
        placeholder={t('login.emailPlaceholder')}
        labelClassName={UPPER_LABEL}
        error={errors.email?.message}
        {...register('email')}
      />
      <PasswordInput
        label={t('login.password')}
        labelClassName={UPPER_LABEL}
        error={errors.password?.message}
        {...register('password')}
      />
      {authError && <p className="text-sm text-accent">{authError}</p>}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full uppercase tracking-wide"
      >
        {t('login.submit')}
      </Button>
    </form>
  )
}

function ForgotPasswordForm() {
  const { t } = useTranslation('auth')
  const forgotPasswordSchema = useMemo(() => makeForgotPasswordSchema(t), [t])
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema) })

  async function onSubmit(values: ForgotPasswordFormValues) {
    await resetPasswordForEmail(values.email)
    setSent(true)
  }

  if (sent) {
    return <p className="text-sm text-ink-muted">{t('login.resetSent')}</p>
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <Input
        label={t('login.email')}
        type="email"
        labelClassName={UPPER_LABEL}
        error={errors.email?.message}
        {...register('email')}
      />
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full uppercase tracking-wide"
      >
        {t('login.sendReset')}
      </Button>
    </form>
  )
}

export function LoginPage({ brand, onLoginSuccess }: LoginPageProps) {
  const { t } = useTranslation('auth')
  const ratesQuery = useExchangeRates()
  const [mode, setMode] = useState<'login' | 'forgot'>('login')

  return (
    <div className="flex min-h-screen flex-col">
      {ratesQuery.data && <CurrencyTicker rates={ratesQuery.data} />}
      <div className="flex flex-1 flex-col sm:flex-row">
        <LoginPanel brand={brand} />
        <div className="relative flex flex-1 items-center justify-center bg-bg px-6 py-10">
          <LanguageSwitcher
            className="absolute right-4 top-4"
            onChange={(next) => void setLocale(next)}
          />
          <div className="w-full max-w-[380px]">
            {mode === 'login' && (
              <>
                <h1 className="text-center text-2xl font-semibold text-ink">
                  {t('login.welcome')}
                </h1>
                <p className="mt-1 text-center text-sm text-ink-muted">
                  {t('login.subtitle')}
                </p>
              </>
            )}
            <div className="mt-6">
              {mode === 'login' ? (
                <LoginForm onLoginSuccess={onLoginSuccess} />
              ) : (
                <ForgotPasswordForm />
              )}
            </div>
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'forgot' : 'login')}
              className="mt-4 text-sm text-ink-muted underline-offset-2 hover:text-ink hover:underline"
            >
              {mode === 'login' ? t('login.forgot') : t('login.backToLogin')}
            </button>

            <div className="mt-10 flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-wide text-ink-muted">
                {t('login.poweredBy')}
              </span>
              <div className="flex items-center gap-4">
                <img src="/assets/logo-nexora.png" alt="Nexora" className="h-6" />
                <img
                  src="/assets/logo-iriz.jpeg"
                  alt="Iriz Soluções em T.I."
                  className="h-8 mix-blend-multiply"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
