import { http } from './http'
import { unwrap } from './utils'
import type { LoginCredentials, LoginResponse, RegisterCredentials, User } from '@/types'

interface ApiUsuario {
  id: number
  nome: string
  email: string
  perfil: number | string
}

const roleByPerfil: Record<number, User['role']> = {
  1: 'admin',
  2: 'tecnico',
  3: 'consulta',
}

function mapUsuario(usuario: ApiUsuario): User {
  const role = roleByPerfil[Number(usuario.perfil)]

  if (!role) {
    throw new Error('O perfil retornado pelo servidor não é válido.')
  }

  return {
    id: usuario.id,
    name: usuario.nome,
    email: usuario.email,
    role,
    active: true,
  }
}

export const authService = {
  async register(credentials: RegisterCredentials): Promise<void> {
    await http.post<{ mensagem?: string }>('/usuarios', {
      nome: credentials.name.trim(),
      email: credentials.email.trim(),
      senha: credentials.password,
      perfil: 1,
      ativo: true,
    })
  },

  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await http.post<{ token: string; usuario: ApiUsuario }>('/login', {
      email: credentials.email.trim(),
      senha: credentials.password,
    })

    return {
      token: data.token,
      user: mapUsuario(data.usuario),
    }
  },

  async logout(): Promise<void> {
    await http.post('/login/deslogar')
  },

  async me(): Promise<User> {
    const { data } = await http.get<User | { data: User }>('/me')
    return unwrap(data)
  },
}
