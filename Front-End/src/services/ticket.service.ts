import { http } from './http'
import { cleanParams, toPaginated, unwrap } from './utils'
import type {
  Paginated,
  Ticket,
  TicketFilters,
  TicketPayload,
  TicketUpdatePayload,
} from '@/types'

export const ticketService = {
  async list(filters: TicketFilters = {}): Promise<Paginated<Ticket>> {
    const { data } = await http.get('/tickets', { params: cleanParams(filters) })
    return toPaginated<Ticket>(data)
  },

  async listByAsset(assetId: number): Promise<Ticket[]> {
    const { data } = await http.get<Ticket[] | { data: Ticket[] }>(`/assets/${assetId}/tickets`)
    return unwrap(data)
  },

  async create(payload: TicketPayload): Promise<Ticket> {
    const { data } = await http.post<Ticket | { data: Ticket }>('/tickets', payload)
    return unwrap(data)
  },

  /** Atualiza status/prioridade/responsável. Status 'encerrado' fecha o chamado. */
  async update(id: number, payload: TicketUpdatePayload): Promise<Ticket> {
    const { data } = await http.patch<Ticket | { data: Ticket }>(`/tickets/${id}`, payload)
    return unwrap(data)
  },
}
