export type MaintenanceType = 'preventiva' | 'corretiva' | 'upgrade' | 'inspecao';

export interface Maintenance {
    id: number
    asset_id: number
    type: MaintenanceType
    description: string
    performed_at: string
    performed_by: string
    cost: number | null
    notes: string | null
    created_at: string
    updated_at: string
}

export interface MaintenancePayload {
    type: MaintenanceType
    description: string
    performed_at: string
    performed_by: string | null
    cost: number | null
    notes: string | null
}

export const MAINTENANCE_TYPE_OPTIONS: { title: string; value: MaintenanceType }[] = [
  { title: 'Preventiva', value: 'preventiva' },
  { title: 'Corretiva', value: 'corretiva' },
  { title: 'Upgrade', value: 'upgrade' },
  { title: 'Inspeção', value: 'inspecao' },
]