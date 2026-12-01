import type { ValidationErrors } from '@/types'

/**
 * Erro padronizado: todo erro de requisição chega nas telas como ApiError,
 * não como AxiosError. Assim as telas não dependem do Axios.
 */
export class ApiError extends Error {
  status: number
  errors: ValidationErrors

  constructor(status: number, message: string, errors: ValidationErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }

  get isValidation(): boolean {
    return this.status === 422
  }

  /** Primeira mensagem de erro de um campo (para :error-messages dos inputs). */
  fieldError(field: string): string | undefined {
    return this.errors[field]?.[0]
  }
}
