import { ApiError } from './apiError'
import { http } from './http'
import { cleanParams } from './utils'
import type {
  AssetSummary,
  MaintenanceFilters,
  MaintenancePayload,
  MaintenanceRecord,
  Ticket,
  UserSummary,
} from '@/types'

type ApiRecord = Record<string, unknown>

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readId(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (isRecord(value) && typeof value.id === 'number') return value.id
  return null
}

function readAsset(value: unknown): AssetSummary | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null
  const code = value.code ?? value.codigo
  const model = value.model ?? value.modelo
  if (typeof code !== 'string' || typeof model !== 'string') return null
  return { id: value.id, code, model }
}

function readTicket(value: unknown): Pick<Ticket, 'id' | 'protocol' | 'title'> | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null
  const protocol = value.protocol ?? value.protocolo
  const title = value.title ?? value.titulo
  if (typeof protocol !== 'string' || typeof title !== 'string') return null
  return { id: value.id, protocol, title }
}

function readTechnician(value: unknown): UserSummary | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null
  const name = value.name ?? value.nome
  return typeof name === 'string' ? { id: value.id, name } : null
}

function fromApi(value: unknown): MaintenanceRecord {
  if (!isRecord(value)) throw new ApiError(502, 'A API retornou uma manutenção inválida.')

  const assetId = readId(value.ativo_id ?? value.asset_id)
  const ticketId = readId(value.chamado_id ?? value.ticket_id)
  const technicianId = readId(value.tecnico_id ?? value.technician_id)
  const problem = value.problema ?? value.problem
  const interventionDate = value.data_intervencao ?? value.intervention_date
  const procedure = value.procedimento ?? value.procedure
  const result = value.resultado ?? value.result

  if (
    typeof value.id !== 'number' ||
    assetId === null ||
    technicianId === null ||
    typeof problem !== 'string' ||
    typeof interventionDate !== 'string' ||
    (procedure !== null && procedure !== undefined && typeof procedure !== 'string') ||
    (result !== null && result !== undefined && typeof result !== 'string') ||
    typeof value.created_at !== 'string' ||
    typeof value.updated_at !== 'string'
  ) {
    throw new ApiError(502, 'A API retornou dados inválidos para uma manutenção.')
  }

  return {
    id: value.id,
    asset_id: assetId,
    ticket_id: ticketId,
    technician_id: technicianId,
    problem,
    intervention_date: interventionDate,
    procedure: typeof procedure === 'string' ? procedure : null,
    result: typeof result === 'string' ? result : null,
    asset: readAsset(value.ativo ?? value.asset),
    ticket: readTicket(value.chamado ?? value.ticket),
    technician: readTechnician(value.tecnico ?? value.technician),
    created_at: value.created_at,
    updated_at: value.updated_at,
  }
}

function recordsFromResponse(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (isRecord(value) && Array.isArray(value.data)) return value.data
  throw new ApiError(502, 'A API retornou uma lista de manutenções inválida.')
}

function recordFromResponse(value: unknown): MaintenanceRecord {
  if (isRecord(value) && 'manutencao' in value) return fromApi(value.manutencao)
  if (isRecord(value) && 'data' in value) return fromApi(value.data)
  return fromApi(value)
}

const apiFieldToFormField: Record<string, string> = {
  ativo_id: 'asset_id',
  chamado_id: 'ticket_id',
  problema: 'problem',
  data_intervencao: 'intervention_date',
  procedimento: 'procedure',
  resultado: 'result',
}

function mapValidationError(error: unknown): never {
  if (error instanceof ApiError && error.isValidation) {
    const errors = Object.fromEntries(
      Object.entries(error.errors).map(([field, messages]) => [
        apiFieldToFormField[field] ?? field,
        messages,
      ]),
    )
    throw new ApiError(error.status, error.message, errors)
  }
  throw error
}

function toApi(payload: MaintenancePayload) {
  return {
    problema: payload.problem,
    data_intervencao: payload.intervention_date,
    procedimento: payload.procedure,
    resultado: payload.result,
    chamado_id: payload.ticket_id ?? null,
  }
}

export const maintenanceService = {
  async list(filters: MaintenanceFilters = {}): Promise<MaintenanceRecord[]> {
    try {
      const { data } = await http.get<unknown[]>('/manutencao', {
        params: cleanParams({
          ativo_id: filters.asset_id,
          chamado_id: filters.ticket_id,
          tecnico_id: filters.technician_id,
          problema: filters.problem?.trim(),
          data_inicio: filters.date_from,
          data_fim: filters.date_to,
        }),
        timeout: 30_000,
      })
      return recordsFromResponse(data).map(fromApi)
    } catch (error) {
      mapValidationError(error)
    }
  },

  async listByAsset(assetId: number): Promise<MaintenanceRecord[]> {
    return this.list({ asset_id: assetId })
  },

  async create(assetId: number, payload: MaintenancePayload): Promise<MaintenanceRecord> {
    try {
      const { data } = await http.post('/manutencao', {
        ativo_id: assetId,
        ...toApi(payload),
      })
      return recordFromResponse(data)
    } catch (error) {
      mapValidationError(error)
    }
  },

  async update(id: number, payload: MaintenancePayload): Promise<MaintenanceRecord> {
    try {
      const { data } = await http.put(`/manutencao/${id}`, toApi(payload))
      return recordFromResponse(data)
    } catch (error) {
      mapValidationError(error)
    }
  },

  async delete(id: number): Promise<void> {
    await http.delete(`/manutencao/${id}`)
  },
}
