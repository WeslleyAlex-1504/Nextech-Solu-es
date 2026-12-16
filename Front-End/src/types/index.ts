/**
 * Tipos do contrato da API do Sistema de Inventário de TI.
 * Arquivo único: copie este arquivo para src/types/index.ts e importe de '@/types'.
 *
 * Seções: COMUM · API · USUÁRIOS · EQUIPAMENTOS · MANUTENÇÕES · CHAMADOS
 */

// ======================================================================
// COMUM
// ======================================================================

/** Identificador numérico de qualquer registro (chave primária do PostgreSQL). */
export type ID = number

/** Data e hora em ISO 8601, como o Laravel devolve. Ex.: "2026-11-20T14:30:00.000000Z". */
export type ISODateTime = string

/** Data sem hora, no formato YYYY-MM-DD. Ex.: "2026-11-20". */
export type ISODate = string

/** Colunas que todo registro do Laravel tem (timestamps()). */
export interface Timestamps {
  created_at: ISODateTime
  updated_at: ISODateTime
}

/** Uma opção de v-select / v-autocomplete do Vuetify. */
export interface SelectOption<T extends string | number = string> {
  title: string
  value: T
}

/**
 * Monta as opções de um select a partir da lista de valores e dos rótulos.
 * Ex.: toOptions(ASSET_STATUS, ASSET_STATUS_LABEL)
 */
export function toOptions<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
): SelectOption<T>[] {
  return values.map((value) => ({ title: labels[value], value }))
}

/** Data de hoje (fuso local, não UTC) no formato YYYY-MM-DD, para valores padrão de formulário. */
export function todayISODate(): ISODate {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// ======================================================================
// API (paginação e erros)
// ======================================================================

/** Metadados de paginação (padrão do Laravel). */
export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

/** Formato paginado normalizado pelos services do front-end. */
export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

/** API Resources do Laravel embrulham o objeto em { data }. */
export interface ApiResource<T> {
  data: T
}

/** A API pode devolver o objeto puro ou embrulhado; os services tratam os dois. */
export type ApiResponse<T> = T | ApiResource<T>

/** Parâmetros de paginação aceitos nas listagens. */
export interface PageParams {
  page?: number
  /** Não está no contrato original: confirmar com o Dev 1 antes de depender dele. */
  per_page?: number
}

/**
 * Erros de validação (HTTP 422), indexados por campo.
 * Ex.: { code: ['Este código de patrimônio já está em uso.'] }
 */
export type ValidationErrors = Record<string, string[]>

/** Corpo de qualquer resposta de erro da API. */
export interface ApiErrorBody {
  message?: string
  mensagem?: string
  errors?: ValidationErrors
  erros?: ValidationErrors
}

// ======================================================================
// USUÁRIOS E AUTENTICAÇÃO
// ======================================================================

// ---------- perfis ----------
export const ROLES = ['admin', 'tecnico', 'consulta'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  tecnico: 'Técnico',
  consulta: 'Consulta',
}

export const ROLE_OPTIONS = toOptions(ROLES, ROLE_LABEL)

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value)
}

// ---------- usuário ----------
export interface User {
  id: ID
  name: string
  email: string
  role: Role
  active: boolean
}

/** Versão mínima de um usuário, usada quando outro registro o referencia (técnico, responsável). */
export type UserSummary = Pick<User, 'id' | 'name'>

/** Dados para criar um usuário (POST /api/usuarios). A senha nunca volta da API. */
export interface UserPayload {
  name: string
  email: string
  role: Role
  active: boolean
  password: string
}

/** Campos aceitos em PUT /api/usuarios/{id}; ativo é alterado por DELETE. */
export type UserUpdatePayload = Partial<Pick<UserPayload, 'name' | 'email' | 'role'>>

// ---------- autenticação ----------
export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
}

/** Resposta do POST /api/login (token Bearer do Sanctum + dados do usuário). */
export interface LoginResponse {
  token: string
  user: User
}

// ======================================================================
// EQUIPAMENTOS (ATIVOS)
// ======================================================================

// ---------- situação ----------
export const ASSET_STATUS = [
  'disponivel',
  'em_uso',
  'em_manutencao',
  'emprestado',
  'reservado',
  'baixado',
  'danificado',
] as const
export type AssetStatus = (typeof ASSET_STATUS)[number]

export const ASSET_STATUS_LABEL: Record<AssetStatus, string> = {
  disponivel: 'Disponível',
  em_uso: 'Em uso',
  em_manutencao: 'Em manutenção',
  emprestado: 'Emprestado',
  reservado: 'Reservado',
  baixado: 'Baixado',
  danificado: 'Danificado',
}

export const ASSET_STATUS_OPTIONS = toOptions(ASSET_STATUS, ASSET_STATUS_LABEL)

export function isAssetStatus(value: unknown): value is AssetStatus {
  return typeof value === 'string' && (ASSET_STATUS as readonly string[]).includes(value)
}

export const ASSET_TYPES = [
  'computador',
  'notebook',
  'servidor',
  'thin_client',
  'monitor',
  'mouse',
  'teclado',
  'webcam',
  'headset',
  'caixa_som',
  'docking_station',
  'impressora',
  'scanner',
  'plotter',
  'switch',
  'roteador',
  'access_point',
  'modem',
  'firewall',
  'patch_panel',
  'camera',
  'dvr',
  'nvr',
  'controle_acesso',
  'nobreak',
  'estabilizador',
  'filtro_linha',
  'pdu',
  'hd_externo',
  'ssd_externo',
  'nas',
  'storage',
  'smartphone',
  'tablet',
  'projetor',
  'televisao',
  'videoconferencia',
  'outros',
] as const
export type AssetType = (typeof ASSET_TYPES)[number]

export const ASSET_CATEGORIES = [
  'computadores',
  'perifericos',
  'impressao',
  'redes',
  'seguranca',
  'energia',
  'armazenamento',
  'dispositivos_moveis',
  'audiovisual',
  'outros',
] as const
export type AssetCategory = (typeof ASSET_CATEGORIES)[number]

function formatAssetOption(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const ASSET_TYPE_OPTIONS: SelectOption<AssetType>[] = ASSET_TYPES.map((value) => ({
  title: formatAssetOption(value),
  value,
}))

export const ASSET_CATEGORY_OPTIONS: SelectOption<AssetCategory>[] = ASSET_CATEGORIES.map(
  (value) => ({
    title: formatAssetOption(value),
    value,
  }),
)

// ---------- equipamento ----------
export interface Asset extends Timestamps {
  id: ID
  /** Código de patrimônio, único. Ex.: "PAT-0001". */
  code: string
  type: AssetType
  category: AssetCategory
  manufacturer: string
  model: string
  gpu: string | null
  motherboard: string | null
  vram: string | null
  processor: string | null
  ram_gb: number | null
  storage_info: string | null
  operating_system: string | null
  location: string | null
  responsible: string | null
  status: AssetStatus
  notes: string | null
  /** Preenchido quando o ativo é baixado (exclusão lógica). */
  deleted_at: ISODateTime | null
}

/** Versão mínima, usada quando outro registro referencia o ativo (chamado, manutenção). */
export type AssetSummary = Pick<Asset, 'id' | 'code' | 'model'>

/** Dados enviados no POST e no PUT de equipamentos. */
export type AssetPayload = Omit<Asset, 'id' | 'created_at' | 'updated_at' | 'deleted_at'>

/** Valores iniciais do formulário de novo ativo. */
export function emptyAssetPayload(): AssetPayload {
  return {
    code: '',
    type: 'computador',
    category: 'computadores',
    manufacturer: '',
    model: '',
    gpu: null,
    motherboard: null,
    vram: null,
    processor: null,
    ram_gb: null,
    storage_info: null,
    operating_system: null,
    location: null,
    responsible: null,
    status: 'disponivel',
    notes: null,
  }
}

/** Filtros do GET /api/ativo. A paginação é aplicada no Front-End. */
export interface AssetFilters extends PageParams {
  search?: string
  status?: AssetStatus | ''
  location?: string
}

// ======================================================================
// MANUTENÇÕES
// ======================================================================

export interface MaintenanceRecord extends Timestamps {
  id: ID
  asset_id: ID
  /** Chamado/OS ao qual a intervenção está vinculada (opcional). */
  ticket_id: ID | null
  problem: string
  intervention_date: ISODateTime
  procedure: string | null
  result: string | null
  technician_id: ID
  asset?: AssetSummary | null
  ticket?: Pick<Ticket, 'id' | 'protocol' | 'title'> | null
  technician?: UserSummary | null
}

export interface MaintenancePayload {
  problem: string
  intervention_date: ISODate
  procedure: string | null
  result: string | null
  ticket_id?: ID | null
}

/** Filtros do GET /api/manutencao. */
export interface MaintenanceFilters {
  asset_id?: ID
  ticket_id?: ID
  technician_id?: ID
  problem?: string
  date_from?: ISODate
  date_to?: ISODate
}

/** Valores iniciais do formulário de nova intervenção (data = hoje). */
export function emptyMaintenancePayload(): MaintenancePayload {
  return {
    problem: '',
    intervention_date: todayISODate(),
    procedure: null,
    result: null,
    ticket_id: null,
  }
}

// ======================================================================
// CHAMADOS / ORDENS DE SERVIÇO
// ======================================================================

// ---------- status ----------
export const TICKET_STATUS = [
  'aberto',
  'em_atendimento',
  'aguardando',
  'resolvido',
  'fechado',
  'encerrado',
] as const
export type TicketStatus = (typeof TICKET_STATUS)[number]

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  aberto: 'Aberto',
  em_atendimento: 'Em atendimento',
  aguardando: 'Aguardando',
  resolvido: 'Resolvido',
  fechado: 'Fechado',
  encerrado: 'Encerrado',
}

export const TICKET_STATUS_OPTIONS = toOptions(TICKET_STATUS, TICKET_STATUS_LABEL)

export function isTicketStatus(value: unknown): value is TicketStatus {
  return typeof value === 'string' && (TICKET_STATUS as readonly string[]).includes(value)
}

// ---------- prioridade ----------
export const TICKET_PRIORITY = ['baixa', 'media', 'alta', 'urgente'] as const
export type TicketPriority = (typeof TICKET_PRIORITY)[number]

export const TICKET_PRIORITY_LABEL: Record<TicketPriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  urgente: 'Urgente',
}

export const TICKET_PRIORITY_OPTIONS = toOptions(TICKET_PRIORITY, TICKET_PRIORITY_LABEL)

// ---------- chamado / ordem de serviço ----------
export interface Ticket extends Omit<Timestamps, 'created_at' | 'updated_at'> {
  id: ID
  created_at: ISODateTime | null
  updated_at: ISODateTime | null
  /** Número da OS, único. Ex.: "OS-2026-001". */
  protocol: string
  asset_id: ID
  title: string
  description: string
  priority: TicketPriority | null
  status: TicketStatus
  opened_by: ID | null
  assigned_to: ID | null
  closed_at: ISODateTime | null
  opened_by_user?: UserSummary | null
  assigned_to_user?: UserSummary | null
  asset?: AssetSummary
}

/** O chamado está pendente (ainda não foi encerrado)? */
export function isTicketOpen(ticket: Pick<Ticket, 'status'>): boolean {
  return ticket.status !== 'encerrado' && ticket.status !== 'fechado'
}

/** Dados do POST /api/chamado. Protocolo, prioridade e situação são definidos pelo back-end. */
export interface TicketPayload {
  asset_id: ID
  title: string
  description: string
}

/** Dados do PUT /api/chamado/{id}. O encerramento usa um endpoint próprio. */
export type TicketUpdateStatus = Exclude<TicketStatus, 'encerrado'>

export interface TicketUpdatePayload {
  status?: TicketUpdateStatus
  priority?: TicketPriority
  assigned_to?: ID | null
}

/** Filtros do GET /api/chamado. */
export interface TicketFilters extends PageParams {
  status?: TicketStatus | ''
  priority?: TicketPriority | ''
  asset_id?: ID
}
