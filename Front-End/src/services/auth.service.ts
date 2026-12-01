import { http } from './http'
import { unwrap } from './utils'
import type { LoginCredentials, LoginResponse, User } from '@/types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await http.post<LoginResponse>('/login', credentials)
    return data
  },

  async logout(): Promise<void> {
    await http.post('/logout')
  },

  async me(): Promise<User> {
    const { data } = await http.get<User | { data: User }>('/me')
    return unwrap(data)
  },
}
