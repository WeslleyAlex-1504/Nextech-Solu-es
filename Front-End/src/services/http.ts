import axios, { AxiosError } from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { ApiError } from './apiError'
import { mockAdapter } from './mock/adapter'
import { isRole } from '@/types'
import type { ApiErrorBody, User } from '@/types'

// ---------- token (Sanctum, modo Bearer) ----------
const TOKEN_KEY = 'inventario:token'
const CACHED_USER_KEY = 'inventario:user'

function isStoredUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false
  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'number' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    isRole(user.role) &&
    typeof user.active === 'boolean'
  )
}

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  getUser(): User | null {
    try {
      const cached = localStorage.getItem(CACHED_USER_KEY)
      if (!cached) return null
      const user: unknown = JSON.parse(cached)
      return isStoredUser(user) ? user : null
    } catch {
      return null
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* storage indisponível: a sessão vale só até recarregar */
    }
  },
  setUser(user: User): void {
    try {
      localStorage.setItem(CACHED_USER_KEY, JSON.stringify(user))
    } catch {
      /* storage indisponível: a sessão vale só até recarregar */
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(CACHED_USER_KEY)
    } catch {
      /* ignora */
    }
  },
}

// ---------- reações globais a erros ----------
// O http.ts não importa store nem router (evita import circular).
// Quem reage aos erros se registra no main.ts via registerHttpHandlers().
interface HttpHandlers {
  onUnauthorized?: () => void
  onForbidden?: (error: ApiError) => void
  onServerError?: (
    error: ApiError,
    context: { method?: string; url?: string; code?: string },
  ) => void
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  networkRetry?: boolean
}

let handlers: HttpHandlers = {}

export function registerHttpHandlers(h: HttpHandlers): void {
  handlers = h
}

// ---------- instância ----------
export const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Modo mock: troca só o "transporte". Services, interceptors e telas não mudam.
if (import.meta.env.VITE_USE_MOCK === 'true') {
  http.defaults.adapter = mockAdapter
}

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function defaultMessage(status: number): string {
  if (status === 0) return 'Sem conexão com o servidor.'
  if (status === 401) return 'Sessão expirada. Faça login novamente.'
  if (status === 403) return 'Você não tem permissão para esta ação.'
  if (status === 404) return 'Registro não encontrado.'
  if (status === 422) return 'Dados inválidos. Revise os campos.'
  if (status >= 500) return 'Erro interno no servidor. Tente novamente.'
  return 'Não foi possível concluir a operação.'
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const request = error.config as RetryableRequestConfig | undefined
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
    const canRetry =
      request?.method?.toLowerCase() === 'get' &&
      !error.response &&
      !timedOut &&
      error.code !== 'ERR_CANCELED' &&
      !request.networkRetry

    if (canRetry && request) {
      request.networkRetry = true
      await new Promise((resolve) => setTimeout(resolve, 350))
      return http.request(request)
    }

    const status = error.response?.status ?? 0
    const body = error.response?.data
    const message =
      timedOut
        ? 'A API demorou demais para responder. Tente novamente.'
        : (body?.message ?? body?.mensagem ?? defaultMessage(status))
    const apiError = new ApiError(
      status,
      message,
      body?.errors ?? body?.erros ?? {},
    )

    // 401 no próprio login = senha errada, não é "sessão expirada"
    const ehLogin = error.config?.url?.endsWith('/login') ?? false

    if (status === 401 && !ehLogin) handlers.onUnauthorized?.()
    else if (status === 403) handlers.onForbidden?.(apiError)
    else if (status === 0 || status >= 500) {
      handlers.onServerError?.(apiError, {
        method: error.config?.method?.toUpperCase(),
        url: error.config?.url,
        code: error.code,
      })
    }

    return Promise.reject(apiError)
  },
)
