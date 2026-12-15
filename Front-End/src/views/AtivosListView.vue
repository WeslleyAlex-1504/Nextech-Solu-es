<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, assetService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import AssetStatusChip from '@/components/common/AssetStatusChip.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import { ASSET_STATUS_OPTIONS, isAssetStatus } from '@/types'
import type { Asset, AssetStatus } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const podeEditar = computed(() => auth.hasRole('admin', 'tecnico'))

// ---------- estado (inicia a partir da URL, então o link é compartilhável) ----------
const q = route.query
const statusInicial: AssetStatus | '' = isAssetStatus(q.status) ? q.status : ''

const filtros = reactive({
  search: typeof q.search === 'string' ? q.search : '',
  status: statusInicial,
  location: typeof q.location === 'string' ? q.location : '',
})
const page = ref(Number(q.page) || 1)
const perPage = ref(10)

const ativos = ref<Asset[]>([])
const total = ref(0)
const carregando = ref(false)
const erro = ref('')

const opcoesStatus = [{ title: 'Todas as situações', value: '' }, ...ASSET_STATUS_OPTIONS]

const headers = [
  { title: 'Código', key: 'code', sortable: false },
  { title: 'Equipamento', key: 'equipment', sortable: false },
  { title: 'Sistema', key: 'operating_system', sortable: false },
  { title: 'Local', key: 'location', sortable: false },
  { title: 'Responsável', key: 'responsible', sortable: false },
  { title: 'Situação', key: 'status', sortable: false },
  { title: '', key: 'actions', sortable: false, align: 'end' as const },
]

const temFiltro = computed(() => !!(filtros.search || filtros.status || filtros.location))

// ---------- carregamento ----------
let ultimaRequisicao = 0

async function carregar() {
  const id = ++ultimaRequisicao // ignora respostas antigas se o usuário digitar rápido
  carregando.value = true
  erro.value = ''
  try {
    const res = await assetService.list({ ...filtros, page: page.value, per_page: perPage.value })
    if (id !== ultimaRequisicao) return
    ativos.value = res.data
    total.value = res.meta.total
  } catch (e) {
    if (id !== ultimaRequisicao) return
    erro.value = e instanceof ApiError ? e.message : 'Erro ao carregar os equipamentos.'
  } finally {
    if (id === ultimaRequisicao) carregando.value = false
  }
}

function sincronizarUrl() {
  const query: Record<string, string> = {}
  if (filtros.search) query.search = filtros.search
  if (filtros.status) query.status = filtros.status
  if (filtros.location) query.location = filtros.location
  if (page.value > 1) query.page = String(page.value)
  router.replace({ query })
}

// filtros: espera 400 ms depois da última tecla e volta para a página 1
let timer: ReturnType<typeof setTimeout> | undefined
watch(filtros, () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    page.value = 1
    sincronizarUrl()
    carregar()
  }, 400)
})

function mudarPagina(nova: number) {
  page.value = nova
  sincronizarUrl()
  carregar()
}

function mudarPorPagina(n: number) {
  perPage.value = n
  mudarPagina(1)
}

function limparFiltros() {
  filtros.search = ''
  filtros.status = ''
  filtros.location = ''
}

function abrir(_e: Event, row: { item: { id: number } }) {
  router.push({ name: 'ativo-detalhe', params: { id: row.item.id } })
}

onMounted(carregar)
</script>

<template>
  <div class="d-flex flex-wrap align-center ga-3 mb-4">
    <div>
      <h1 class="text-headline-small font-weight-bold ma-0">Equipamentos</h1>
      <p class="text-body-medium text-medium-emphasis ma-0">
        {{ total }} {{ total === 1 ? 'equipamento encontrado' : 'equipamentos encontrados' }}
      </p>
    </div>
    <v-spacer />
    <v-btn v-if="podeEditar" to="/ativos/novo" color="primary" prepend-icon="mdi-plus" size="large">
      Novo ativo
    </v-btn>
  </div>

  <v-card class="pa-4 mb-4">
    <div class="filtros">
      <v-text-field
        v-model="filtros.search"
        class="filtros__busca"
        label="Buscar por código, fabricante ou modelo"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
      />
      <v-select v-model="filtros.status" :items="opcoesStatus" label="Situação" hide-details />
      <v-text-field
        v-model="filtros.location"
        label="Localização"
        prepend-inner-icon="mdi-map-marker-outline"
        clearable
        hide-details
      />
      <v-btn
        variant="text"
        icon="mdi-filter-off-outline"
        title="Limpar filtros"
        :disabled="!temFiltro"
        @click="limparFiltros"
      />
    </div>
  </v-card>

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
    {{ erro }}
    <template #append>
      <v-btn variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>

  <v-card v-if="carregando" class="pa-4">
    <LoadingSkeleton type="table" label="Carregando equipamentos..." />
  </v-card>

  <v-card v-else>
    <v-data-table-server
      :headers="headers"
      :items="ativos"
      :items-length="total"
      :page="page"
      :items-per-page="perPage"
      :items-per-page-options="[10, 20, 50]"
      class="bg-transparent"
      @update:page="mudarPagina"
      @update:items-per-page="mudarPorPagina"
      @click:row="abrir"
    >
      <template #item.code="{ item }">
        <span class="font-weight-bold">{{ item.code }}</span>
      </template>

      <template #item.equipment="{ item }">
        <div class="font-weight-medium">{{ item.manufacturer }} {{ item.model }}</div>
        <div v-if="item.category === 'computadores'" class="text-body-small text-medium-emphasis">
          {{ item.processor ?? '—' }}<template v-if="item.ram_gb"> · {{ item.ram_gb }} GB RAM</template>
        </div>
      </template>

      <template #item.operating_system="{ item }">
        {{ item.category === 'computadores' ? item.operating_system ?? '—' : '—' }}
      </template>
      <template #item.location="{ item }">{{ item.location ?? '—' }}</template>
      <template #item.responsible="{ item }">{{ item.responsible ?? '—' }}</template>

      <template #item.status="{ item }">
        <AssetStatusChip :status="item.status" />
      </template>

      <template #item.actions>
        <v-icon icon="mdi-chevron-right" color="secondary" />
      </template>

      <template #no-data>
        <div class="py-10 text-center">
          <v-icon icon="mdi-laptop-off" size="48" color="secondary" />
          <p class="mt-3 mb-0 font-weight-medium">Nenhum equipamento encontrado</p>
          <p class="text-body-medium text-medium-emphasis ma-0">
            {{ temFiltro ? 'Tente mudar ou limpar os filtros.' : 'Ainda não há equipamentos cadastrados.' }}
          </p>
        </div>
      </template>
    </v-data-table-server>
  </v-card>
</template>

<style scoped>
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 12px;
  align-items: center;
}

@media (max-width: 960px) {
  .filtros {
    grid-template-columns: 1fr 1fr auto;
  }
  .filtros__busca {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .filtros {
    grid-template-columns: 1fr auto;
  }
}

/* linhas clicáveis */
:deep(tbody tr) {
  cursor: pointer;
}
</style>
