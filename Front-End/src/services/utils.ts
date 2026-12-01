import type { Paginated, PaginationMeta } from '@/types'

interface RawPage<T> extends Partial<PaginationMeta> {
  data: T[]
  meta?: Partial<PaginationMeta>
}

/**
 * Aceita os dois formatos de paginação do Laravel:
 *  - ResourceCollection: { data: [...], meta: { current_page, ... } }
 *  - paginate() puro:    { data: [...], current_page, last_page, ... }
 */
export function toPaginated<T>(raw: RawPage<T>): Paginated<T> {
  const m = raw.meta ?? raw
  return {
    data: raw.data,
    meta: {
      current_page: m.current_page ?? 1,
      last_page: m.last_page ?? 1,
      per_page: m.per_page ?? raw.data.length,
      total: m.total ?? raw.data.length,
    },
  }
}

/** API Resources do Laravel embrulham o objeto em { data }. Isto remove o embrulho se existir. */
export function unwrap<T>(body: T | { data: T }): T {
  if (body && typeof body === 'object' && 'data' in body) {
    return (body as { data: T }).data
  }
  return body as T
}

/** Remove '', null e undefined antes de enviar como query string. */
export function cleanParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
  ) as Partial<T>
}
