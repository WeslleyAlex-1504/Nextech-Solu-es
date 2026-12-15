import { AxiosError } from 'axios'
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { assets, counters, maintenances, tickets, users } from './db'
import {
  ASSET_CATEGORIES,
  ASSET_STATUS,
  ASSET_TYPES,
  ROLES,
  TICKET_PRIORITY,
  TICKET_STATUS,
} from '@/types'
import type {
  Asset,
  MaintenanceRecord,
  Paginated,
  Ticket,
  User,
  ValidationErrors,
} from '@/types'

type Body = Record<string, unknown>
type Query = Record<string, string | number | undefined>

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const MOCK_PASSWORD_RESET_CODE = '1234567890'
const passwordResetRequests = new Map<string, number>()

function respond(config: InternalAxiosRequestConfig, status: number, data: unknown): AxiosResponse {
  return { data, status, statusText: String(status), headers: {}, config }
}

function fail(
  config: InternalAxiosRequestConfig,
  status: number,
  message: string,
  errors?: ValidationErrors,
): AxiosError {
  const response = respond(config, status, errors ? { message, errors } : { message })
  return new AxiosError(message, String(status), config, undefined, response)
}

function paginate<T>(list: T[], query: Query): Paginated<T> {
  const perPage = Number(query.per_page) || 10
  const page = Math.max(Number(query.page) || 1, 1)
  const start = (page - 1) * perPage
  return {
    data: list.slice(start, start + perPage),
    meta: {
      current_page: page,
      last_page: Math.max(Math.ceil(list.length / perPage), 1),
      per_page: perPage,
      total: list.length,
    },
  }
}

function required(body: Body, fields: string[]): ValidationErrors {
  const errors: ValidationErrors = {}
  for (const f of fields) {
    const v = body[f]
    if (v === undefined || v === null || String(v).trim() === '') {
      errors[f] = ['Este campo é obrigatório.']
    }
  }
  return errors
}

const publicUser = (u: User & { password: string }): User => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  active: u.active,
})

const perfilByRole: Record<User['role'], number> = {
  consulta: 1,
  tecnico: 2,
  admin: 3,
}

function roleFromPerfil(value: unknown): User['role'] | null {
  const perfil = Number(value)
  if (perfil === 1) return 'consulta'
  if (perfil === 2) return 'tecnico'
  if (perfil === 3) return 'admin'
  return null
}

function usuarioToApi(user: User) {
  return {
    id: user.id,
    nome: user.name,
    email: user.email,
    perfil: perfilByRole[user.role],
    ativo: user.active,
  }
}

function assetToApi(asset: Asset) {
  return {
    id: asset.id,
    codigo: asset.code,
    tipo: asset.type,
    categoria: asset.category,
    fabricante: asset.manufacturer,
    modelo: asset.model,
    gpu: asset.gpu,
    placa_mae: asset.motherboard,
    vram: asset.vram,
    processador: asset.processor,
    memoria_ram_gb: asset.ram_gb,
    armazenamento: asset.storage_info,
    sistema_operacional: asset.operating_system,
    localizacao: asset.location,
    responsavel: asset.responsible,
    situacao: asset.status,
    observacoes: asset.notes,
    created_at: asset.created_at,
    updated_at: asset.updated_at,
  }
}

function nullableString(value: unknown): string | null {
  return value === null || value === undefined || value === '' ? null : String(value)
}

function assetFromApi(body: Body, id: number, createdAt: string, updatedAt = createdAt): Asset {
  return {
    id,
    code: String(body.codigo),
    type: body.tipo as Asset['type'],
    category: body.categoria as Asset['category'],
    manufacturer: String(body.fabricante),
    model: String(body.modelo),
    gpu: nullableString(body.gpu),
    motherboard: nullableString(body.placa_mae),
    vram: nullableString(body.vram),
    processor: nullableString(body.processador),
    ram_gb: body.memoria_ram_gb === null ? null : Number(body.memoria_ram_gb),
    storage_info: nullableString(body.armazenamento),
    operating_system: nullableString(body.sistema_operacional),
    location: nullableString(body.localizacao),
    responsible: nullableString(body.responsavel),
    status: body.situacao as Asset['status'],
    notes: nullableString(body.observacoes),
    created_at: createdAt,
    updated_at: updatedAt,
    deleted_at: null,
  }
}

function maintenanceToApi(maintenance: MaintenanceRecord) {
  const asset = assets.find((item) => item.id === maintenance.asset_id)
  const ticket = tickets.find((item) => item.id === maintenance.ticket_id)
  const technician = users.find((item) => item.id === maintenance.technician_id)

  return {
    id: maintenance.id,
    ativo_id: maintenance.asset_id,
    chamado_id: maintenance.ticket_id,
    tecnico_id: maintenance.technician_id,
    problema: maintenance.problem,
    data_intervencao: maintenance.intervention_date,
    procedimento: maintenance.procedure,
    resultado: maintenance.result,
    created_at: maintenance.created_at,
    updated_at: maintenance.updated_at,
    ativo: asset ? assetToApi(asset) : null,
    chamado: ticket
      ? { id: ticket.id, protocolo: ticket.protocol, titulo: ticket.title }
      : null,
    tecnico: technician ? usuarioToApi(technician) : null,
  }
}

function userFromToken(config: InternalAxiosRequestConfig) {
  const header = String(config.headers.get('Authorization') ?? '')
  const id = Number(header.replace('Bearer mock-token-', ''))
  return users.find((u) => u.id === id && u.active)
}

export const mockAdapter: AxiosAdapter = async (config) => {
  await sleep(300) // simula latência de rede

  const method = (config.method ?? 'get').toLowerCase()
  const path = (config.url ?? '').split('?')[0] ?? ''
  const body: Body =
    typeof config.data === 'string' && config.data ? JSON.parse(config.data) : (config.data ?? {})
  const query = (config.params ?? {}) as Query
  const ok = (data: unknown, status = 200) => respond(config, status, data)

  // ---------- autenticação ----------
  if (method === 'post' && path === '/login') {
    const user = users.find((u) => u.email === body.email && u.password === body.senha && u.active)
    if (!user) {
      throw fail(config, 422, 'Credenciais inválidas.', {
        email: ['E-mail ou senha incorretos.'],
      })
    }
    return ok({
      mensagem: 'Login realizado com sucesso',
      token: `mock-token-${user.id}`,
      tipo: 'Bearer',
      usuario: usuarioToApi(user),
    })
  }

  if (method === 'post' && path === '/login/recuperar-senha') {
    const email = String(body.email ?? '').trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw fail(config, 422, 'Informe um endereço de e-mail válido.', {
        email: ['Informe um endereço de e-mail válido.'],
      })
    }

    const user = users.find((item) => item.email.toLowerCase() === email)
    if (!user) {
      return ok({ mensagem: 'Se o e-mail estiver cadastrado, você receberá um código.' })
    }

    passwordResetRequests.set(email, Date.now() + 15 * 60 * 1000)
    return ok({
      mensagem: 'Se o e-mail estiver cadastrado, você receberá um código.',
      codigo_teste: MOCK_PASSWORD_RESET_CODE,
    })
  }

  if (method === 'post' && path === '/login/reset-password') {
    const errors: ValidationErrors = {}
    const email = String(body.email ?? '').trim().toLowerCase()
    const code = String(body.codigo ?? '').trim()
    const newPassword = String(body.nova_senha ?? '')
    const confirmation = String(body.nova_senha_confirmation ?? '')

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = ['Informe um endereço de e-mail válido.']
    }
    if (code.length !== 10) errors.codigo = ['O código deve possuir 10 caracteres.']
    if (newPassword.length < 8) errors.nova_senha = ['A senha deve possuir pelo menos 8 caracteres.']
    if (newPassword !== confirmation) {
      errors.nova_senha = ['A confirmação da senha não confere.']
    }
    if (Object.keys(errors).length) {
      throw fail(config, 422, 'Dados inválidos.', errors)
    }

    const user = users.find((item) => item.email.toLowerCase() === email)
    const expiresAt = passwordResetRequests.get(email)
    if (!user || !expiresAt) throw fail(config, 400, 'Código ou e-mail inválido.')
    if (Date.now() > expiresAt) {
      passwordResetRequests.delete(email)
      throw fail(config, 400, 'Código expirado. Solicite um novo código.')
    }
    if (code !== MOCK_PASSWORD_RESET_CODE) throw fail(config, 400, 'Código ou e-mail inválido.')

    user.password = newPassword
    passwordResetRequests.delete(email)
    return ok({ mensagem: 'Senha alterada com sucesso!' })
  }

  const me = userFromToken(config)
  if (!me) throw fail(config, 401, 'Não autenticado.')

  if (method === 'post' && path === '/login/deslogar') {
    return ok({ mensagem: 'Logout realizado com sucesso.' })
  }
  if (method === 'get' && path === '/me') return ok({ data: publicUser(me) })

  const podeEscrever = me.role !== 'consulta'
  const negar = () => fail(config, 403, 'Você não tem permissão para esta ação.')
  let m: RegExpExecArray | null

  // ---------- ativos (contrato Laravel) ----------
  if (method === 'get' && path === '/ativo') {
    const search = String(query.busca ?? '').toLowerCase()
    const location = String(query.localizacao ?? '').toLowerCase()
    const list = assets.filter(
      (asset) =>
        (!search ||
          [
            asset.code,
            asset.type,
            asset.category,
            asset.manufacturer,
            asset.model,
            asset.gpu ?? '',
            asset.motherboard ?? '',
            asset.vram ?? '',
            asset.processor ?? '',
            asset.location ?? '',
            asset.responsible ?? '',
          ].some((value) => value.toLowerCase().includes(search))) &&
        (!query.situacao || asset.status === query.situacao) &&
        (!location || (asset.location ?? '').toLowerCase().includes(location)),
    )
    return ok(list.map(assetToApi))
  }

  if (method === 'post' && path === '/ativo') {
    if (!podeEscrever) throw negar()
    const errors = required(body, [
      'codigo',
      'tipo',
      'categoria',
      'fabricante',
      'modelo',
      'situacao',
    ])
    if (!ASSET_TYPES.includes(body.tipo as never)) errors.tipo = ['Tipo inválido.']
    if (!ASSET_CATEGORIES.includes(body.categoria as never)) errors.categoria = ['Categoria inválida.']
    if (!ASSET_STATUS.includes(body.situacao as never)) errors.situacao = ['Situação inválida.']
    if (assets.some((asset) => asset.code === body.codigo)) {
      errors.codigo = ['Este código já está em uso.']
    }
    if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)

    const agora = new Date().toISOString()
    const novo = assetFromApi(body, counters.asset++, agora)
    assets.push(novo)
    return ok({ ativo: assetToApi(novo) }, 201)
  }

  if ((m = /^\/ativo\/(.+)$/.exec(path))) {
    const encodedCode = m[1]
    if (!encodedCode) throw fail(config, 404, 'Ativo não encontrado.')
    const codigo = decodeURIComponent(encodedCode)
    const index = assets.findIndex((asset) => asset.code === codigo)
    if (index < 0) throw fail(config, 404, 'Ativo não encontrado.')
    const asset = assets[index]
    if (!asset) throw fail(config, 404, 'Ativo não encontrado.')

    if (method === 'put') {
      if (!podeEscrever) throw negar()
      const errors = required(body, [
        'codigo',
        'tipo',
        'categoria',
        'fabricante',
        'modelo',
        'situacao',
      ])
      if (!ASSET_TYPES.includes(body.tipo as never)) errors.tipo = ['Tipo inválido.']
      if (!ASSET_CATEGORIES.includes(body.categoria as never)) {
        errors.categoria = ['Categoria inválida.']
      }
      if (!ASSET_STATUS.includes(body.situacao as never)) errors.situacao = ['Situação inválida.']
      if (assets.some((item) => item.code === body.codigo && item.id !== asset.id)) {
        errors.codigo = ['Este código já está em uso.']
      }
      if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)

      const atualizado = assetFromApi(body, asset.id, asset.created_at, new Date().toISOString())
      assets[index] = atualizado
      return ok({ ativo: assetToApi(atualizado) })
    }

    if (method === 'delete') {
      if (!podeEscrever) throw negar()
      assets.splice(index, 1)
      return ok({ mensagem: 'Ativo excluído com sucesso.' })
    }
  }

  const usuarioMatch = /^\/usuarios\/(\d+)$/.exec(path)
  const exclusaoUsuarioMatch = /^\/usuarios\/delete\/(\d+)$/.exec(path)
  if (path === '/usuarios' || usuarioMatch || exclusaoUsuarioMatch) {
    if (me.role !== 'admin') throw negar()

    if (method === 'get' && path === '/usuarios') {
      return ok({ usuarios: users.map(usuarioToApi) })
    }

    if (method === 'post' && path === '/usuarios') {
      const errors = required(body, ['nome', 'email', 'senha', 'perfil', 'ativo'])
      const role = roleFromPerfil(body.perfil)
      const password = typeof body.senha === 'string' ? body.senha : ''
      if (!role) errors.perfil = ['Perfil inválido.']
      if (users.some((user) => user.email === body.email)) {
        errors.email = ['Este e-mail já está cadastrado.']
      }
      if (
        password.length < 8 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password) ||
        !/[0-9]/.test(password) ||
        !/[^a-zA-Z0-9]/.test(password)
      ) {
        errors.senha = ['A senha deve conter 8 caracteres, maiúscula, minúscula, número e símbolo.']
      }
      if (Object.keys(errors).length || !role) {
        throw fail(config, 422, 'Dados inválidos.', errors)
      }

      const novo: User & { password: string } = {
        id: counters.user++,
        name: String(body.nome).trim(),
        email: String(body.email).trim(),
        role,
        active: body.ativo === true || body.ativo === 1 || body.ativo === '1',
        password,
      }
      users.push(novo)
      return ok({ usuario: usuarioToApi(novo) }, 201)
    }

    if (method === 'put' && usuarioMatch) {
      const usuario = users.find((user) => user.id === Number(usuarioMatch[1]))
      if (!usuario) throw fail(config, 404, 'Usuário não encontrado.')

      const errors: ValidationErrors = {}
      if (typeof body.nome === 'string') {
        if (body.nome.trim().length < 2) errors.nome = ['O nome deve possuir pelo menos 2 caracteres.']
        else usuario.name = body.nome.trim()
      }
      if (typeof body.email === 'string') {
        if (users.some((user) => user.id !== usuario.id && user.email === body.email)) {
          errors.email = ['Este e-mail já está cadastrado.']
        } else {
          usuario.email = body.email.trim()
        }
      }
      if (body.perfil !== undefined) {
        const role = roleFromPerfil(body.perfil)
        if (!role) errors.perfil = ['Perfil inválido.']
        else usuario.role = role
      }
      if (Object.keys(errors).length) throw fail(config, 422, 'Erro de validação.', errors)
      return ok({ usuario: usuarioToApi(usuario) })
    }

    if (method === 'delete' && usuarioMatch) {
      const usuario = users.find((user) => user.id === Number(usuarioMatch[1]))
      if (!usuario) throw fail(config, 404, 'Usuário não encontrado.')
      usuario.active = !usuario.active
      return ok({ usuario: usuarioToApi(usuario) })
    }

    if (method === 'delete' && exclusaoUsuarioMatch) {
      const index = users.findIndex((user) => user.id === Number(exclusaoUsuarioMatch[1]))
      if (index < 0) throw fail(config, 404, 'Usuário não encontrado.')
      users.splice(index, 1)
      return ok({ mensagem: 'Usuário excluído permanentemente com sucesso.' })
    }
  }

  // ---------- usuários (admin) ----------
  if (path === '/users' || /^\/users\/\d+$/.test(path)) {
    if (me.role !== 'admin') throw negar()

    if (method === 'get' && path === '/users') return ok({ data: users.map(publicUser) })

    if (method === 'post' && path === '/users') {
      const errors = required(body, ['name', 'email', 'role', 'password'])
      if (body.role && !ROLES.includes(body.role as never)) errors.role = ['Perfil inválido.']
      if (users.some((u) => u.email === body.email)) errors.email = ['Este e-mail já está em uso.']
      if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)
      const novo = { id: counters.user++, active: true, ...body } as User & { password: string }
      users.push(novo)
      return ok({ data: publicUser(novo) }, 201)
    }

    if (method === 'patch' && (m = /^\/users\/(\d+)$/.exec(path))) {
      const user = users.find((u) => u.id === Number(m![1]))
      if (!user) throw fail(config, 404, 'Usuário não encontrado.')
      Object.assign(user, body)
      return ok({ data: publicUser(user) })
    }
  }

  // ---------- equipamentos ----------
  if (method === 'get' && path === '/assets') {
    const search = String(query.search ?? '').toLowerCase()
    const location = String(query.location ?? '').toLowerCase()
    const list = assets.filter(
      (a) =>
        (!search || [a.code, a.manufacturer, a.model].some((t) => t.toLowerCase().includes(search))) &&
        (!query.status || a.status === query.status) &&
        (!location || (a.location ?? '').toLowerCase().includes(location)),
    )
    return ok(paginate(list, query))
  }

  if (method === 'post' && path === '/assets') {
    if (!podeEscrever) throw negar()
    const errors = required(body, ['code', 'manufacturer', 'model', 'status'])
    if (body.status && !ASSET_STATUS.includes(body.status as never)) errors.status = ['Situação inválida.']
    if (assets.some((a) => a.code === body.code)) errors.code = ['Este código de patrimônio já está em uso.']
    if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)
    const agora = new Date().toISOString()
    const novo = {
      processor: null, ram_gb: null, storage_info: null, operating_system: null,
      location: null, responsible: null, notes: null,
      ...body, id: counters.asset++, created_at: agora, updated_at: agora, deleted_at: null,
    } as Asset
    assets.push(novo)
    return ok({ data: novo }, 201)
  }

  if ((m = /^\/assets\/(\d+)$/.exec(path))) {
    const asset = assets.find((a) => a.id === Number(m![1]))
    if (!asset) throw fail(config, 404, 'Equipamento não encontrado.')

    if (method === 'get') return ok({ data: asset })

    if (method === 'put') {
      if (!podeEscrever) throw negar()
      const errors = required(body, ['code', 'manufacturer', 'model', 'status'])
      if (assets.some((a) => a.code === body.code && a.id !== asset.id)) {
        errors.code = ['Este código de patrimônio já está em uso.']
      }
      if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)
      Object.assign(asset, body, { updated_at: new Date().toISOString() })
      return ok({ data: asset })
    }

    if (method === 'delete') {
      if (me.role === 'consulta') throw negar()
      asset.status = 'baixado'
      asset.deleted_at = new Date().toISOString()
      return ok({ message: 'Equipamento baixado.' })
    }
  }

  // ---------- manutenções (contrato Laravel) ----------
  const manutencaoMatch = /^\/manutencao\/(\d+)$/.exec(path)
  if (path === '/manutencao' || manutencaoMatch) {
    if (me.role === 'consulta') throw negar()

    if (method === 'get' && path === '/manutencao') {
      const problem = String(query.problema ?? '').toLocaleLowerCase()
      const start = String(query.data_inicio ?? '')
      const end = String(query.data_fim ?? '')
      const list = maintenances
        .filter(
          (item) =>
            (!query.ativo_id || item.asset_id === Number(query.ativo_id)) &&
            (!query.chamado_id || item.ticket_id === Number(query.chamado_id)) &&
            (!query.tecnico_id || item.technician_id === Number(query.tecnico_id)) &&
            (!problem || item.problem.toLocaleLowerCase().includes(problem)) &&
            (!start || item.intervention_date.slice(0, 10) >= start) &&
            (!end || item.intervention_date.slice(0, 10) <= end),
        )
        .sort((a, b) => b.id - a.id)
      return ok(list.map(maintenanceToApi))
    }

    if (method === 'get' && manutencaoMatch) {
      const maintenance = maintenances.find((item) => item.id === Number(manutencaoMatch[1]))
      if (!maintenance) throw fail(config, 404, 'Manutenção não encontrada.')
      return ok(maintenanceToApi(maintenance))
    }

    if (method === 'post' && path === '/manutencao') {
      const errors = required(body, ['ativo_id', 'problema'])
      const assetId = Number(body.ativo_id)
      const asset = assets.find((item) => item.id === assetId)
      if (!asset) errors.ativo_id = ['Equipamento não encontrado.']

      const ticketId =
        body.chamado_id === null || body.chamado_id === undefined
          ? null
          : Number(body.chamado_id)
      const ticket = ticketId === null ? null : tickets.find((item) => item.id === ticketId)
      if (ticketId !== null && (!ticket || ticket.asset_id !== assetId)) {
        errors.chamado_id = ['Selecione um chamado do equipamento informado.']
      }

      const interventionDate = String(body.data_intervencao ?? new Date().toISOString())
      if (Number.isNaN(Date.parse(interventionDate))) {
        errors.data_intervencao = ['Informe uma data válida.']
      }
      if (Object.keys(errors).length || !asset) {
        throw fail(config, 422, 'Dados inválidos.', errors)
      }

      const now = new Date().toISOString()
      const maintenance: MaintenanceRecord = {
        id: counters.maintenance++,
        asset_id: assetId,
        ticket_id: ticketId,
        technician_id: me.id,
        problem: String(body.problema).trim(),
        intervention_date: interventionDate,
        procedure: nullableString(body.procedimento),
        result: nullableString(body.resultado),
        asset: { id: asset.id, code: asset.code, model: asset.model },
        ticket: ticket
          ? { id: ticket.id, protocol: ticket.protocol, title: ticket.title }
          : null,
        technician: { id: me.id, name: me.name },
        created_at: now,
        updated_at: now,
      }
      maintenances.push(maintenance)
      return ok(
        { mensagem: 'Manutenção registrada com sucesso.', manutencao: maintenanceToApi(maintenance) },
        201,
      )
    }

    if (method === 'put' && manutencaoMatch) {
      const maintenance = maintenances.find((item) => item.id === Number(manutencaoMatch[1]))
      if (!maintenance) throw fail(config, 404, 'Manutenção não encontrada.')
      if (me.role !== 'admin' && maintenance.technician_id !== me.id) throw negar()

      const errors: ValidationErrors = {}
      let ticketId = maintenance.ticket_id
      if ('chamado_id' in body) {
        ticketId = body.chamado_id === null ? null : Number(body.chamado_id)
        const ticket = ticketId === null ? null : tickets.find((item) => item.id === ticketId)
        if (ticketId !== null && (!ticket || ticket.asset_id !== maintenance.asset_id)) {
          errors.chamado_id = ['Selecione um chamado do equipamento vinculado.']
        }
      }
      if ('problema' in body && (typeof body.problema !== 'string' || !body.problema.trim())) {
        errors.problema = ['Informe o problema identificado.']
      }
      if (
        'data_intervencao' in body &&
        (typeof body.data_intervencao !== 'string' ||
          Number.isNaN(Date.parse(body.data_intervencao)))
      ) {
        errors.data_intervencao = ['Informe uma data válida.']
      }
      if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)
      if (Object.keys(body).length === 0) {
        throw fail(config, 422, 'Informe ao menos um campo para atualizar.')
      }

      maintenance.ticket_id = ticketId
      if (typeof body.problema === 'string') maintenance.problem = body.problema.trim()
      if (typeof body.data_intervencao === 'string') {
        maintenance.intervention_date = body.data_intervencao
      }
      if ('procedimento' in body) maintenance.procedure = nullableString(body.procedimento)
      if ('resultado' in body) maintenance.result = nullableString(body.resultado)
      const updatedTicket = tickets.find((item) => item.id === ticketId)
      maintenance.ticket = updatedTicket
        ? { id: updatedTicket.id, protocol: updatedTicket.protocol, title: updatedTicket.title }
        : null
      maintenance.updated_at = new Date().toISOString()
      return ok({
        mensagem: 'Manutenção atualizada com sucesso.',
        manutencao: maintenanceToApi(maintenance),
      })
    }

    if (method === 'delete' && manutencaoMatch) {
      if (me.role !== 'admin') throw negar()
      const index = maintenances.findIndex((item) => item.id === Number(manutencaoMatch[1]))
      if (index < 0) throw fail(config, 404, 'Manutenção não encontrada.')
      maintenances.splice(index, 1)
      return ok({ mensagem: 'Manutenção excluída com sucesso.' })
    }
  }

  // ---------- manutenções legadas ----------
  if ((m = /^\/assets\/(\d+)\/maintenances$/.exec(path))) {
    const assetId = Number(m[1])
    if (!assets.some((a) => a.id === assetId)) throw fail(config, 404, 'Equipamento não encontrado.')

    if (method === 'get') {
      const list = maintenances
        .filter((r) => r.asset_id === assetId)
        .sort((a, b) => b.intervention_date.localeCompare(a.intervention_date))
      return ok({ data: list })
    }

    if (method === 'post') {
      if (!podeEscrever) throw negar()
      const errors = required(body, ['problem', 'intervention_date', 'procedure', 'result'])
      if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)
      const agora = new Date().toISOString()
      const novo = {
        ticket_id: null,
        ...body,
        id: counters.maintenance++, asset_id: assetId,
        technician_id: me.id, technician: { id: me.id, name: me.name },
        created_at: agora, updated_at: agora,
      } as (typeof maintenances)[number]
      maintenances.push(novo)
      return ok({ data: novo }, 201)
    }
  }

  // ---------- chamados / OS ----------
  if (method === 'get' && (m = /^\/assets\/(\d+)\/tickets$/.exec(path))) {
    return ok({ data: tickets.filter((t) => t.asset_id === Number(m![1])) })
  }

  if (method === 'get' && path === '/tickets') {
    const list = tickets.filter(
      (t) =>
        (!query.status || t.status === query.status) &&
        (!query.asset_id || t.asset_id === Number(query.asset_id)),
    )
    return ok(paginate(list, query))
  }

  if (method === 'post' && path === '/tickets') {
    if (!podeEscrever) throw negar()
    const errors = required(body, ['asset_id', 'title', 'description'])
    if (body.priority && !TICKET_PRIORITY.includes(body.priority as never)) errors.priority = ['Prioridade inválida.']
    if (Object.keys(errors).length) throw fail(config, 422, 'Dados inválidos.', errors)
    const asset = assets.find((a) => a.id === Number(body.asset_id))
    if (!asset) throw fail(config, 422, 'Dados inválidos.', { asset_id: ['Equipamento não encontrado.'] })
    const agora = new Date().toISOString()
    const id = counters.ticket++
    const novo = {
      ...body, priority: body.priority ?? null, id, asset_id: asset.id,
      protocol: `OS-${new Date().getFullYear()}-${String(id).padStart(3, '0')}`,
      status: 'aberto', opened_by: me.id, assigned_to: null, closed_at: null,
      created_at: agora, updated_at: agora,
      asset: { id: asset.id, code: asset.code, model: asset.model },
    } as Ticket
    tickets.push(novo)
    return ok({ data: novo }, 201)
  }

  if (method === 'patch' && (m = /^\/tickets\/(\d+)$/.exec(path))) {
    if (!podeEscrever) throw negar()
    const ticket = tickets.find((t) => t.id === Number(m![1]))
    if (!ticket) throw fail(config, 404, 'Chamado não encontrado.')
    if (body.status && !TICKET_STATUS.includes(body.status as never)) {
      throw fail(config, 422, 'Dados inválidos.', { status: ['Status inválido.'] })
    }
    Object.assign(ticket, body, { updated_at: new Date().toISOString() })
    if (ticket.status === 'encerrado' && !ticket.closed_at) ticket.closed_at = new Date().toISOString()
    return ok({ data: ticket })
  }

  if (method === 'delete' && (m = /^\/tickets\/(\d+)$/.exec(path))) {
    if (!podeEscrever) throw negar()
    const index = tickets.findIndex((ticket) => ticket.id === Number(m![1]))
    if (index < 0) throw fail(config, 404, 'Chamado não encontrado.')
    tickets.splice(index, 1)
    return ok({ mensagem: 'Chamado excluído com sucesso.' })
  }

  throw fail(config, 404, `Rota não encontrada no mock: ${method.toUpperCase()} ${path}`)
}
