import { http } from './http'
import { unwrap } from './utils'
import type { MaintenancePayload, MaintenanceRecord } from '@/types'

export const maintenanceService = {
  /** Histórico do equipamento, já ordenado por data pelo back-end. */
  async listByAsset(assetId: number): Promise<MaintenanceRecord[]> {
    const { data } = await http.get<MaintenanceRecord[] | { data: MaintenanceRecord[] }>(
      `/assets/${assetId}/maintenances`,
    )
    return unwrap(data)
  },

  async create(assetId: number, payload: MaintenancePayload): Promise<MaintenanceRecord> {
    const { data } = await http.post<MaintenanceRecord | { data: MaintenanceRecord }>(
      `/assets/${assetId}/maintenances`,
      payload,
    )
    return unwrap(data)
  },
}
