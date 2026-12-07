export type TicketStatus = 'aberto' | 'em_andamento' | 'aguardando' | 'concluido' | 'cancelado';
export type TicketPriority = 'baixa' | 'media' | 'alta' | 'critica'

export interface Ticket {
  id: number
  code?: string
  asset_id: number
  asset?: {
    id: number
    code: string
    manufacturer: string
    model: string
  }
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  opened_by?: string | null
  assigned_to?: string | null
  created_at: string
  updated_at: string
  closed_at?: string | null
}

export interface TicketPayload {
  asset_id: number
  title: string
  description: string
  priority: TicketPriority
}

export const TICKET_STATUS_OPTIONS: { title: string; value: TicketStatus }[] = [
  { title: 'Aberto', value: 'aberto' },
  { title: 'Em andamento', value: 'em_andamento' },
  { title: 'Aguardando', value: 'aguardando' },
  { title: 'Concluído', value: 'concluido' },
  { title: 'Cancelado', value: 'cancelado' },
]

export const TICKET_PRIORITY_OPTIONS: { title: string; value: TicketPriority }[] = [
  { title: 'Baixa', value: 'baixa' },
  { title: 'Média', value: 'media' },
  { title: 'Alta', value: 'alta' },
  { title: 'Crítica', value: 'critica' },
]

export function isTicketStatus(value: unknown): value is TicketStatus {
  return (
    value === 'aberto' ||
    value === 'em_andamento' ||
    value === 'aguardando' ||
    value === 'concluido' ||
    value === 'cancelado'
  )
}