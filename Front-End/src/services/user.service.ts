import { http } from './http'
import { unwrap } from './utils'
import type { User, UserPayload } from '@/types'

// Somente perfil administrador.
export const userService = {
  async list(): Promise<User[]> {
    const { data } = await http.get<User[] | { data: User[] }>('/users')
    return unwrap(data)
  },

  async create(payload: UserPayload): Promise<User> {
    const { data } = await http.post<User | { data: User }>('/users', payload)
    return unwrap(data)
  },

  async update(id: number, payload: Partial<UserPayload>): Promise<User> {
    const { data } = await http.patch<User | { data: User }>(`/users/${id}`, payload)
    return unwrap(data)
  },
}
