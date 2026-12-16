import { ApiError } from './apiError'
import { http } from './http'
import { cleanParams } from './utils'
import { isAssetStatus } from '@/types'
import type {
  Asset,
  AssetFilters,
  AssetPayload,
  AssetStatus,
  Paginated,
  ValidationErrors,
} from '@/types'

interface ApiAsset {
  id: number
  codigo: string
  tipo: Asset['type']
  categoria: Asset['category']
  fabricante: string
  modelo: string
  gpu?: string | null
  placa_mae?: string | null
  vram?: string | null
  processador: string | null
  memoria_ram_gb: number | null
  armazenamento: string | null
  sistema_operacional: string | null
  localizacao: string | null
  responsavel: string | null
  situacao: AssetStatus | null
  observacoes: string | null
  created_at: string
  updated_at: string
}

interface ApiAssetResponse {
  ativo: ApiAsset
}

const apiFieldToFormField: Record<string, string> = {
  codigo: 'code',
  tipo: 'type',
  categoria: 'category',
  fabricante: 'manufacturer',
  modelo: 'model',
  gpu: 'gpu',
  placa_mae: 'motherboard',
  vram: 'vram',
  processador: 'processor',
  memoria_ram_gb: 'ram_gb',
  armazenamento: 'storage_info',
  sistema_operacional: 'operating_system',
  localizacao: 'location',
  responsavel: 'responsible',
  situacao: 'status',
  observacoes: 'notes',
}

function mapValidationError(error: unknown): never {
  if (error instanceof ApiError && error.isValidation) {
    const errors: ValidationErrors = Object.fromEntries(
      Object.entries(error.errors).map(([field, messages]) => [
        apiFieldToFormField[field] ?? field,
        messages,
      ]),
    )
    throw new ApiError(error.status, error.message, errors)
  }

  throw error
}

function fromApi(asset: ApiAsset): Asset {
  const status = asset.situacao ?? 'disponivel'

  if (!isAssetStatus(status)) {
    throw new ApiError(502, `A API retornou uma situação de ativo inválida: ${status}`)
  }

  return {
    id: asset.id,
    code: asset.codigo,
    type: asset.tipo,
    category: asset.categoria,
    manufacturer: asset.fabricante,
    model: asset.modelo,
    gpu: asset.gpu ?? null,
    motherboard: asset.placa_mae ?? null,
    vram: asset.vram ?? null,
    processor: asset.processador,
    ram_gb: asset.memoria_ram_gb,
    storage_info: asset.armazenamento,
    operating_system: asset.sistema_operacional,
    location: asset.localizacao,
    responsible: asset.responsavel,
    status,
    notes: asset.observacoes,
    created_at: asset.created_at,
    updated_at: asset.updated_at,
    deleted_at: null,
  }
}

function toApi(payload: AssetPayload) {
  return {
    codigo: payload.code,
    tipo: payload.type,
    categoria: payload.category,
    fabricante: payload.manufacturer,
    modelo: payload.model,
    gpu: payload.gpu,
    placa_mae: payload.motherboard,
    vram: payload.vram,
    processador: payload.processor,
    memoria_ram_gb: payload.ram_gb,
    armazenamento: payload.storage_info,
    sistema_operacional: payload.operating_system,
    localizacao: payload.location,
    responsavel: payload.responsible,
    situacao: payload.status,
    observacoes: payload.notes,
  }
}

async function fetchAssets(params: Record<string, string | undefined> = {}): Promise<ApiAsset[]> {
  const { data } = await http.get<ApiAsset[]>('/ativo', {
    params: cleanParams(params),
    timeout: 30_000,
  })
  return data
}

const ASSET_CACHE_TTL_MS = 30_000
const assetCache = new Map<number, { asset: Asset; expiresAt: number }>()

function rememberAsset(asset: Asset): Asset {
  assetCache.set(asset.id, { asset, expiresAt: Date.now() + ASSET_CACHE_TTL_MS })
  return asset
}

function cachedAsset(id: number): Asset | null {
  const cached = assetCache.get(id)
  if (!cached) return null
  if (cached.expiresAt <= Date.now()) {
    assetCache.delete(id)
    return null
  }
  return cached.asset
}

async function findById(id: number): Promise<Asset> {
  const cached = cachedAsset(id)
  if (cached) return cached

  const assets = (await fetchAssets()).map(fromApi)
  const asset = assets.find((item) => item.id === id)

  if (!asset) throw new ApiError(404, 'Ativo não encontrado.')
  return rememberAsset(asset)
}

export const assetService = {
  async list(filters: AssetFilters = {}): Promise<Paginated<Asset>> {
    const assets = (await fetchAssets({
      busca: filters.search?.trim() || undefined,
      situacao: filters.status || undefined,
      localizacao: filters.location?.trim() || undefined,
    })).map(fromApi)

    const currentPage = Math.max(1, Math.trunc(filters.page ?? 1))
    const perPage = Math.max(1, Math.trunc(filters.per_page ?? 10))
    const start = (currentPage - 1) * perPage
    const data = assets.slice(start, start + perPage)
    data.forEach(rememberAsset)

    return {
      data,
      meta: {
        current_page: currentPage,
        last_page: Math.max(1, Math.ceil(assets.length / perPage)),
        per_page: perPage,
        total: assets.length,
      },
    }
  },

  async get(id: number): Promise<Asset> {
    return findById(id)
  },

  async create(payload: AssetPayload): Promise<Asset> {
    try {
      const { data } = await http.post<ApiAssetResponse>('/ativo', toApi(payload))
      return rememberAsset(fromApi(data.ativo))
    } catch (error) {
      mapValidationError(error)
    }
  },

  async update(code: string, payload: AssetPayload): Promise<Asset> {
    try {
      const { data } = await http.put<ApiAssetResponse>(
        `/ativo/${encodeURIComponent(code)}`,
        toApi(payload),
      )
      return rememberAsset(fromApi(data.ativo))
    } catch (error) {
      mapValidationError(error)
    }
  },

  async retire(asset: Asset): Promise<Asset> {
    const { data } = await http.put<ApiAssetResponse>(
      `/ativo/${encodeURIComponent(asset.code)}`,
      toApi({
        code: asset.code,
        type: asset.type,
        category: asset.category,
        manufacturer: asset.manufacturer,
        model: asset.model,
        gpu: asset.gpu,
        motherboard: asset.motherboard,
        vram: asset.vram,
        processor: asset.processor,
        ram_gb: asset.ram_gb,
        storage_info: asset.storage_info,
        operating_system: asset.operating_system,
        location: asset.location,
        responsible: asset.responsible,
        status: 'baixado',
        notes: asset.notes,
      }),
    )
    return rememberAsset(fromApi(data.ativo))
  },

  async delete(asset: Pick<Asset, 'id' | 'code'>): Promise<void> {
    await http.delete(`/ativo/${encodeURIComponent(asset.code)}`)
    assetCache.delete(asset.id)
  },
}
