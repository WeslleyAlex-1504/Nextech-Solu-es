import { http } from './http'
import { cleanParams, toPaginated, unwrap } from './utils'
import type { Asset, AssetFilters, AssetPayload, Paginated } from '@/types'

export const assetService = {
  async list(filters: AssetFilters = {}): Promise<Paginated<Asset>> {
    const { data } = await http.get('/assets', { params: cleanParams(filters) })
    return toPaginated<Asset>(data)
  },

  async get(id: number): Promise<Asset> {
    const { data } = await http.get<Asset | { data: Asset }>(`/assets/${id}`)
    return unwrap(data)
  },

  async create(payload: AssetPayload): Promise<Asset> {
    const { data } = await http.post<Asset | { data: Asset }>('/assets', payload)
    return unwrap(data)
  },

  async update(id: number, payload: AssetPayload): Promise<Asset> {
    const { data } = await http.put<Asset | { data: Asset }>(`/assets/${id}`, payload)
    return unwrap(data)
  },

  /** Baixa lógica (o back-end não apaga de verdade). */
  async remove(id: number): Promise<void> {
    await http.delete(`/assets/${id}`)
  },
}
