import { ApiError } from './apiError'
import { http } from './http'
import type { Role, User, UserPayload } from '@/types'

interface ApiUsuario {
  id: number
  nome: string
  email: string
  perfil: number | string
  ativo: boolean | number | string
}

const roleByPerfil: Record<number, Role> = {
  1: 'consulta',
  2: 'tecnico',
  3: 'admin',
}

const perfilByRole: Record<Role, number> = {
  consulta: 1,
  tecnico: 2,
  admin: 3,
}

const apiFieldToFormField: Record<string, string> = {
  nome: 'name',
  senha: 'password',
  perfil: 'role',
  ativo: 'active',
}

function isApiUsuario(value: unknown): value is ApiUsuario {
  if (typeof value !== 'object' || value === null) return false
  const usuario = value as Record<string, unknown>
  return (
    typeof usuario.id === 'number' &&
    typeof usuario.nome === 'string' &&
    typeof usuario.email === 'string' &&
    (typeof usuario.perfil === 'number' || typeof usuario.perfil === 'string') &&
    (typeof usuario.ativo === 'boolean' ||
      typeof usuario.ativo === 'number' ||
      typeof usuario.ativo === 'string')
  )
}

function fromApi(usuario: ApiUsuario): User {
  const role = roleByPerfil[Number(usuario.perfil)]
  const activeValues: Array<boolean | number | string> = [true, false, 0, 1, '0', '1', 'true', 'false']
  const active = [true, 1, '1', 'true'].some((value) => value === usuario.ativo)

  if (!role || !activeValues.some((value) => value === usuario.ativo)) {
    throw new ApiError(502, 'A API retornou um perfil ou estado de usuário inválido.')
  }

  return {
    id: usuario.id,
    name: usuario.nome,
    email: usuario.email,
    role,
    active,
  }
}

function toApi(payload: Partial<UserPayload>) {
  return {
    ...(payload.name !== undefined ? { nome: payload.name.trim() } : {}),
    ...(payload.email !== undefined ? { email: payload.email.trim() } : {}),
    ...(payload.role !== undefined ? { perfil: perfilByRole[payload.role] } : {}),
    ...(payload.active !== undefined ? { ativo: payload.active } : {}),
    ...(payload.password !== undefined ? { senha: payload.password } : {}),
  }
}

function getUsuario(data: unknown): ApiUsuario {
  if (typeof data !== 'object' || data === null || !('usuario' in data)) {
    throw new ApiError(502, 'A API retornou uma resposta de usuário inválida.')
  }

  const usuario = data.usuario
  if (!isApiUsuario(usuario)) {
    throw new ApiError(502, 'A API retornou uma resposta de usuário inválida.')
  }

  return usuario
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

export const userService = {
  async list(): Promise<User[]> {
    try {
      const { data } = await http.get<ApiUsuario[] | { usuarios: ApiUsuario[] }>('/usuarios')
      const usuarios = Array.isArray(data) ? data : data.usuarios
      return usuarios.map(fromApi)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404 && error.message === 'Nenhum usuário registrado') {
        return []
      }
      throw error
    }
  },

  async create(payload: UserPayload): Promise<User> {
    try {
      const { data } = await http.post('/usuarios', toApi(payload))
      return fromApi(getUsuario(data))
    } catch (error) {
      mapValidationError(error)
    }
  },

  async update(id: number, payload: Partial<Omit<UserPayload, 'password'>>): Promise<User> {
    try {
      const { data } = await http.put(`/usuarios/${id}`, toApi(payload))
      return fromApi(getUsuario(data))
    } catch (error) {
      mapValidationError(error)
    }
  },

  async toggleActive(id: number): Promise<User> {
    const { data } = await http.delete(`/usuarios/${id}`)
    return fromApi(getUsuario(data))
  },

  async deletePermanently(id: number): Promise<void> {
    await http.delete(`/usuarios/delete/${id}`)
  },
}
