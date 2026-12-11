import {
  ArrowLeftRight,
  Banknote,
  BarChart3,
  BookUser,
  Building,
  Building2,
  CalendarClock,
  ClipboardCheck,
  Coins,
  FileText,
  FolderOpen,
  Handshake,
  Home as HomeIcon,
  Landmark,
  LineChart,
  Megaphone,
  Monitor,
  Package,
  Send,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { ModuleStatus } from '../components'

// Textos (label/description) ficam em locales/<idioma>/registry.json, por id.
export type ModuleId =
  | 'suprimentos'
  | 'engenharia'
  | 'recursos-humanos'
  | 'arquitetura'
  | 'marketing'
  | 'financeiro'
  | 'tecnologia-da-informacao'
  | 'comercial'
  | 'agenda-fornecedores'
  | 'analise-solicitacoes'
  | 'disparo-solicitacoes'
  | 'documentos'
  | 'em-negociacao'
  | 'equalizacao-orcamentos'
  | 'cobrador-entregas'
  | 'logistica-interna'
  | 'gerador-fretes'
  | 'dashboard-interativo'
  | 'leitor-nota-fiscal'
  | 'dados-cadastrais-obras'
  | 'concorrencia-rfq-rfp'

export interface ModuleCardData {
  id: ModuleId
  icon: LucideIcon
  status: ModuleStatus
  /** Presente só nos módulos que já navegam de verdade nesta fase. */
  route?: string
}

// Setores exibidos na Home. Conteúdo do produto (não vocabulário por
// cliente): nomes, descrições e ordem vêm do sistema de referência do
// cliente, fiéis ao pedido — só "Suprimentos" navega nesta fase.
export const sectorRegistry: ModuleCardData[] = [
  {
    id: 'suprimentos',
    icon: Package,
    status: 'disponivel',
    route: '/suprimentos',
  },
  {
    id: 'engenharia',
    icon: HomeIcon,
    status: 'disponivel',
  },
  {
    id: 'recursos-humanos',
    icon: Users,
    status: 'beta',
  },
  {
    id: 'arquitetura',
    icon: Landmark,
    status: 'beta',
  },
  {
    id: 'marketing',
    icon: Megaphone,
    status: 'em-breve',
  },
  {
    id: 'financeiro',
    icon: Banknote,
    status: 'em-breve',
  },
  {
    id: 'tecnologia-da-informacao',
    icon: Monitor,
    status: 'em-breve',
  },
  {
    id: 'comercial',
    icon: Building2,
    status: 'em-breve',
  },
]

// Ferramentas exibidas dentro do setor Suprimentos (/suprimentos).
// Só "Agenda de Fornecedores" navega para uma página real nesta fase.
export const suprimentosRegistry: ModuleCardData[] = [
  {
    id: 'agenda-fornecedores',
    icon: BookUser,
    status: 'disponivel',
    route: '/suprimentos/agenda-fornecedores',
  },
  {
    id: 'analise-solicitacoes',
    icon: ClipboardCheck,
    status: 'disponivel',
    route: '/suprimentos/analise-solicitacoes',
  },
  {
    id: 'disparo-solicitacoes',
    icon: Send,
    status: 'disponivel',
    route: '/suprimentos/disparo-solicitacoes',
  },
  {
    id: 'documentos',
    icon: FolderOpen,
    status: 'disponivel',
    route: '/suprimentos/documentos',
  },
  {
    id: 'em-negociacao',
    icon: Handshake,
    status: 'disponivel',
    route: '/suprimentos/em-negociacao',
  },
  {
    id: 'equalizacao-orcamentos',
    icon: BarChart3,
    status: 'disponivel',
    route: '/suprimentos/equalizacao',
  },
  {
    id: 'cobrador-entregas',
    icon: CalendarClock,
    status: 'beta',
    route: '/suprimentos/entregas',
  },
  {
    id: 'logistica-interna',
    icon: ArrowLeftRight,
    status: 'disponivel',
  },
  {
    id: 'gerador-fretes',
    icon: Truck,
    status: 'beta',
  },
  {
    id: 'dashboard-interativo',
    icon: LineChart,
    status: 'beta',
  },
  {
    id: 'leitor-nota-fiscal',
    icon: FileText,
    status: 'beta',
  },
  {
    id: 'dados-cadastrais-obras',
    icon: Building,
    status: 'disponivel',
    route: '/suprimentos/unidades',
  },
  {
    id: 'concorrencia-rfq-rfp',
    icon: Coins,
    status: 'beta',
  },
]
