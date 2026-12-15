import { ApiError } from './apiError'
import { http } from './http'
import type {
  AssetSummary,
  Paginated,
  Ticket,
  TicketFilters,
  TicketPayload,
  TicketPriority,
  TicketStatus,
  TicketUpdatePayload,
  UserSummary,
} from '@/types'
import { TICKET_PRIORITY, TICKET_STATUS } from '@/types'

type ApiRecord = Record<string, unknown>

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readId(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (isRecord(value) && typeof value.id === 'number') return value.id
  return null
}

function readUser(value: unknown): UserSummary | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null
  const name = typeof value.name === 'string' ? value.name : value.nome
  return typeof name === 'string' ? { id: value.id, name } : null
}

function readAsset(value: unknown): AssetSummary | undefined {
  if (!isRecord(value) || typeof value.id !== 'number') return undefined
  const code = value.code ?? value.codigo
  const model = value.model ?? value.modelo
  if (typeof code !== 'string' || typeof model !== 'string') return undefined
  return { id: value.id, code, model }
}

function fromApi(value: unknown): Ticket {
  if (!isRecord(value)) throw new ApiError(502, 'A API retornou um chamado inválido.')

  const protocol = value.protocol ?? value.protocolo
  const assetId = value.asset_id ?? value.ativo_id
  const title = value.title ?? value.titulo
  const description = value.description ?? value.descricao
  const priority = value.priority ?? value.prioridade
  const status = value.status ?? value.situacao
  const openedBy = readId(value.opened_by ?? value.aberto_por)
  const assignedTo = readId(value.assigned_to ?? value.atribuido_para)
  const asset = readAsset(value.asset ?? value.ativo)

  if (
    typeof value.id !== 'number' ||
    typeof protocol !== 'string' ||
    typeof assetId !== 'number' ||
    typeof title !== 'string' ||
    typeof description !== 'string' ||
    openedBy === null ||
    typeof value.created_at !== 'string' ||
    typeof value.updated_at !== 'string' ||
    (priority !== null &&
      priority !== undefined &&
      !TICKET_PRIORITY.includes(priority as TicketPriority)) ||
    typeof status !== 'string' ||
    !TICKET_STATUS.includes(status as TicketStatus)
  ) {
    throw new ApiError(502, 'A API retornou dados inválidos para um chamado.')
  }

  const closedAt = value.closed_at ?? value.encerrado_em

  return {
    id: value.id,
    protocol,
    asset_id: assetId,
    title,
    description,
    priority: (priority as TicketPriority | null | undefined) ?? null,
    status: status as TicketStatus,
    opened_by: openedBy,
    assigned_to: assignedTo,
    closed_at: typeof closedAt === 'string' ? closedAt : null,
    opened_by_user: readUser(value.opened_by ?? value.aberto_por),
    assigned_to_user: readUser(value.assigned_to ?? value.atribuido_para),
    ...(asset ? { asset } : {}),
    created_at: value.created_at,
    updated_at: value.updated_at,
  }
}

function recordsFromResponse(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (isRecord(value) && Array.isArray(value.data)) return value.data
  throw new ApiError(502, 'A API retornou uma lista de chamados inválida.')
}

function ticketFromResponse(value: unknown): Ticket {
  if (isRecord(value)) {
    if ('chamado' in value) return fromApi(value.chamado)
    if ('data' in value) return fromApi(value.data)
  }
  return fromApi(value)
}

function emptyListError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    error.message === 'Nenhum chamado encontrado.'
  )
}

const usingMock = import.meta.env.VITE_USE_MOCK === 'true'

export const ticketService = {
  async list(filters: TicketFilters = {}): Promise<Paginated<Ticket>> {
    let response: unknown
    try {
      const { data } = usingMock
        ? await http.get('/tickets', {
            params: {
              ...(filters.status ? { status: filters.status } : {}),
              ...(filters.asset_id ? { asset_id: filters.asset_id } : {}),
              per_page: 1000,
            },
          })
        : await http.get('/chamado', {
            params: {
              ...(filters.status ? { situacao: filters.status } : {}),
              ...(filters.priority ? { prioridade: filters.priority } : {}),
              ...(filters.asset_id ? { ativo_id: filters.asset_id } : {}),
            },
          })
      response = data
    } catch (error) {
      if (emptyListError(error)) {
        return {
          data: [],
          meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
        }
      }
      throw error
    }

    let tickets = recordsFromResponse(response).map(fromApi)
    if (filters.priority) {
      tickets = tickets.filter((ticket) => ticket.priority === filters.priority)
    }

    return {
      data: tickets,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: tickets.length || 10,
        total: tickets.length,
      },
    }
  },

  async create(payload: TicketPayload): Promise<Ticket> {
    const body = usingMock
      ? payload
      : {
          ativo_id: payload.asset_id,
          titulo: payload.title,
          descricao: payload.description,
        }
    const { data } = usingMock
      ? await http.post('/tickets', body)
      : await http.post('/chamado', body)
    return ticketFromResponse(data)
  },

  async update(id: number, payload: TicketUpdatePayload): Promise<Ticket> {
    const body = usingMock
      ? payload
      : {
          ...(payload.status !== undefined ? { situacao: payload.status } : {}),
          ...(payload.priority !== undefined ? { prioridade: payload.priority } : {}),
          ...(payload.assigned_to !== undefined ? { atribuido_para: payload.assigned_to } : {}),
        }
    const { data } = usingMock
      ? await http.patch(`/tickets/${id}`, body)
      : await http.put(`/chamado/${id}`, body)
    return ticketFromResponse(data)
  },

  async close(id: number): Promise<Ticket> {
    const { data } = usingMock
      ? await http.patch(`/tickets/${id}`, { status: 'encerrado' })
      : await http.put(`/chamado/${id}/fechar`)
    return ticketFromResponse(data)
  },

  async delete(id: number): Promise<void> {
    if (usingMock) {
      await http.delete(`/tickets/${id}`)
      return
    }
    await http.delete(`/chamado/${id}`)
  },
}
