import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authService, tokenStorage } from '@/services'
import type { LoginCredentials, Role, User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(tokenStorage.get())
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)
  const role = computed<Role | null>(() => user.value?.role ?? null)

  function hasRole(...roles: Role[]): boolean {
    return !!role.value && roles.includes(role.value)
  }

  function clearSession(): void {
    user.value = null
    token.value = null
    tokenStorage.clear()
  }

  async function login(credentials: LoginCredentials): Promise<void> {
    loading.value = true
    try {
      const res = await authService.login(credentials)
      token.value = res.token
      tokenStorage.set(res.token)
      user.value = res.user
    } finally {
      loading.value = false
    }
  }

  /** Recarrega o usuário a partir do token salvo (ex.: depois de F5). */
  async function fetchMe(): Promise<void> {
    user.value = await authService.me()
  }

  async function logout(): Promise<void> {
    try {
      await authService.logout()
    } catch {
      /* mesmo se a API falhar, a sessão local é encerrada */
    } finally {
      clearSession()
    }
  }

  return { user, token, loading, isAuthenticated, role, hasRole, clearSession, login, fetchMe, logout }
})
