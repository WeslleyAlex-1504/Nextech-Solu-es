import { http } from './http'
import type { LoginCredentials, LoginResponse, RegisterCredentials, User } from '@/types'

interface ApiUsuario {
  id: number
  nome: string
  email: string
  perfil: number | string
}

const roleByPerfil: Record<number, User['role']> = {
  3: 'admin',
  2: 'tecnico',
  1: 'consulta',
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

  async requestPasswordReset(email: string): Promise<{ message: string; testCode?: string }> {
    const { data } = await http.post<{ mensagem?: string; codigo_teste?: string }>(
      '/login/recuperar-senha',
      { email: email.trim() },
    )

    return {
      message: data.mensagem ?? 'Se o e-mail estiver cadastrado, você receberá um código.',
      ...(data.codigo_teste ? { testCode: data.codigo_teste } : {}),
    }
  },

  async resetPassword(input: {
    email: string
    code: string
    password: string
    passwordConfirmation: string
  }): Promise<void> {
    await http.post('/login/reset-password', {
      email: input.email.trim(),
      codigo: input.code.trim(),
      nova_senha: input.password,
      nova_senha_confirmation: input.passwordConfirmation,
    })
  },
}
