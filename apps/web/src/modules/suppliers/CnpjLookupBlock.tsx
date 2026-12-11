import { useState } from 'react'
import { Button, Card, Input } from '../../components'
import { useTranslation } from 'react-i18next'

export interface CnpjLookupBlockProps {
  onSearch: (cnpj: string) => void
}

// Ponto de entrada manual da busca de "fornecedores semelhantes": o comprador
// já sabe um CNPJ de cabeça (não precisa ser de um fornecedor cadastrado) e
// busca outras empresas do mesmo ramo (CNAE) a partir dele. Mesmo fluxo do
// botão "Buscar semelhantes" no card do fornecedor — só muda a origem do
// CNPJ de referência (digitado aqui, em vez de já cadastrado).
export function CnpjLookupBlock({ onSearch }: CnpjLookupBlockProps) {
  const { t } = useTranslation('suppliers')
  const [cnpj, setCnpj] = useState('')

  const digits = cnpj.replace(/\D/g, '')
  const isValid = digits.length === 14

  return (
    <Card className="mt-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <img src="/assets/icone-ia.png" alt="" className="h-6 w-6" />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">
            {t('cnpjLookupBlock.empresasDoMesmoRamo')}
          </p>
          <p className="text-xs text-ink-muted">
            {t('cnpjLookupBlock.sugestoesAPartirDoCnae')}
          </p>
        </div>
      </div>

      <Input
        label={t('cnpjLookupBlock.cnpjConhecido')}
        placeholder="00.000.000/0000-00"
        value={cnpj}
        onChange={(e) => setCnpj(e.target.value)}
      />

      <Button
        variant="primary"
        className="w-full"
        disabled={!isValid}
        onClick={() => onSearch(digits)}
      >
        {t('cnpjLookupBlock.buscar')}
      </Button>
    </Card>
  )
}
