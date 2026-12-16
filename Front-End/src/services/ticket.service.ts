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
  ValidationErrors,
  UserSummary,
} from '@/types'
import { TICKET_PRIORITY, TICKET_STATUS } from '@/types'

type ApiRecord = Record<string, unknown>

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseId(value: unknown): number | null {
  const id = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null
}

function readId(value: unknown): number | null {
  if (isRecord(value)) return parseId(value.id)
  return parseId(value)
}

function readUser(value: unknown): UserSummary | null {
  if (!isRecord(value)) return null
  const id = parseId(value.id)
  if (id === null) return null
  const name = typeof value.name === 'string' ? value.name : value.nome
  return typeof name === 'string' ? { id, name } : null
}

function readAsset(value: unknown): AssetSummary | undefined {
  if (!isRecord(value)) return undefined
  const id = parseId(value.id)
  if (id === null) return undefined
  const code = value.code ?? value.codigo
  const model = value.model ?? value.modelo
  if (typeof code !== 'string' || typeof model !== 'string') return undefined
  return { id, code, model }
}

function normalizeStatus(value: unknown): unknown {
  return typeof value === 'string'
    ? value.trim().toLocaleLowerCase('pt-BR').replace(/[\s-]+/g, '_')
    : value
}

function fromApi(value: unknown): Ticket {
  if (!isRecord(value)) {
    console.error('[ticketService] Resposta de chamado fora do formato esperado', {
      receivedType: Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value,
    })
    throw new ApiError(502, 'A API retornou um chamado inválido.')
  }

  const id = parseId(value.id)
  const protocol = value.protocol ?? value.protocolo
  const assetId = parseId(value.asset_id ?? value.ativo_id)
  const title = value.title ?? value.titulo
  const description = value.description ?? value.descricao
  const priority = value.priority ?? value.prioridade
  const rawStatus = value.status ?? value.situacao
  const status = normalizeStatus(rawStatus)
  const openedBy = readId(value.opened_by ?? value.aberto_por)
  const assignedTo = readId(value.assigned_to ?? value.atribuido_para)
  const asset = readAsset(value.asset ?? value.ativo)
  const createdAt = value.created_at
  const updatedAt = value.updated_at
  const normalizedPriority = priority === '' ? null : priority

  if (
    id === null ||
    typeof protocol !== 'string' ||
    assetId === null ||
    typeof title !== 'string' ||
    typeof description !== 'string' ||
    (normalizedPriority !== null &&
      normalizedPriority !== undefined &&
      !TICKET_PRIORITY.includes(normalizedPriority as TicketPriority)) ||
    typeof status !== 'string' ||
    !TICKET_STATUS.includes(status as TicketStatus) ||
    (createdAt !== null && createdAt !== undefined && typeof createdAt !== 'string') ||
    (updatedAt !== null && updatedAt !== undefined && typeof updatedAt !== 'string')
  ) {
    const invalidFields: string[] = []
    if (id === null) invalidFields.push('id')
    if (typeof protocol !== 'string') invalidFields.push('protocolo')
    if (assetId === null) invalidFields.push('ativo_id')
    if (typeof title !== 'string') invalidFields.push('titulo')
    if (typeof description !== 'string') invalidFields.push('descricao')
    if (
      normalizedPriority !== null &&
      normalizedPriority !== undefined &&
      !TICKET_PRIORITY.includes(normalizedPriority as TicketPriority)
    ) {
      invalidFields.push('prioridade')
    }
    if (typeof status !== 'string' || !TICKET_STATUS.includes(status as TicketStatus)) {
      invalidFields.push('situacao')
    }
    if (createdAt !== null && createdAt !== undefined && typeof createdAt !== 'string') {
      invalidFields.push('created_at')
    }
    if (updatedAt !== null && updatedAt !== undefined && typeof updatedAt !== 'string') {
      invalidFields.push('updated_at')
    }

    const invalidValues: Record<string, unknown> = {}
    if (invalidFields.includes('situacao')) {
      invalidValues.situacao = rawStatus
      invalidValues.situacao_normalizada = status
    }
    if (invalidFields.includes('prioridade')) invalidValues.prioridade = priority
    if (invalidFields.includes('protocolo')) invalidValues.protocolo = protocol
    if (invalidFields.includes('ativo_id')) invalidValues.ativo_id = value.asset_id ?? value.ativo_id

    console.error('[ticketService] Resposta inválida ao converter chamado', {
      id: value.id ?? null,
      protocolo: value.protocol ?? value.protocolo ?? null,
      invalidFields,
      invalidValues,
    })

    throw new ApiError(
      502,
      `A API retornou dados inválidos para um chamado (${invalidFields.join(', ')}).`,
    )
  }

  const closedAt = value.closed_at ?? value.encerrado_em

  return {
    id,
    protocol,
    asset_id: assetId,
    title,
    description,
    priority: (normalizedPriority as TicketPriority | null | undefined) ?? null,
    status: status as TicketStatus,
    opened_by: openedBy,
    assigned_to: assignedTo,
    closed_at: typeof closedAt === 'string' ? closedAt : null,
    opened_by_user: readUser(
      value.opened_by_user ?? value.opened_by ?? value.aberto_por,
    ),
    assigned_to_user: readUser(
      value.assigned_to_user ?? value.assigned_to ?? value.atribuido_para,
    ),
    ...(asset ? { asset } : {}),
    created_at: typeof createdAt === 'string' ? createdAt : null,
    updated_at: typeof updatedAt === 'string' ? updatedAt : null,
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

const apiFieldToFormField: Record<string, string> = {
  protocolo: 'protocol',
  ativo_id: 'asset_id',
  titulo: 'title',
  descricao: 'description',
  prioridade: 'priority',
  situacao: 'status',
  aberto_por: 'opened_by',
  atribuido_para: 'assigned_to',
  encerrado_em: 'closed_at',
}

function mapValidationError(error: unknown): never {
  if (error instanceof ApiError && error.isValidation) {
    const errors: ValidationErrors = Object.fromEntries(
      Object.entries(error.errors).map(([field, messages]) => [
        apiFieldToFormField[field] ?? field,
        messages,
      ]),
    )
    throw new ApiError(error.status, error.message, errors)
  }

  throw error
}

export const ticketService = {
  async list(
    filters: TicketFilters = {},
  ): Promise<Paginated<Ticket> & { invalidRecords: number }> {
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
            timeout: 30_000,
          })
      response = data
    } catch (error) {
      if (emptyListError(error)) {
        return {
          data: [],
          meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
          invalidRecords: 0,
        }
      }
      throw error
    }

    let invalidRecords = 0
    let tickets: Ticket[] = []
    for (const record of recordsFromResponse(response)) {
      try {
        tickets.push(fromApi(record))
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 502) throw error
        invalidRecords += 1
      }
    }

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
      invalidRecords,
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
    try {
      const { data } = usingMock
        ? await http.post('/tickets', body)
        : await http.post('/chamado', body)
      return ticketFromResponse(data)
    } catch (error) {
      mapValidationError(error)
    }
  },

  async update(id: number, payload: TicketUpdatePayload): Promise<Ticket> {
    const body = usingMock
      ? payload
      : {
          ...(payload.status !== undefined ? { situacao: payload.status } : {}),
          ...(payload.priority !== undefined ? { prioridade: payload.priority } : {}),
          ...(payload.assigned_to !== undefined ? { atribuido_para: payload.assigned_to } : {}),
        }
    try {
      const { data } = usingMock
        ? await http.patch(`/tickets/${id}`, body)
        : await http.put(`/chamado/${id}`, body)
      return ticketFromResponse(data)
    } catch (error) {
      mapValidationError(error)
    }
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
