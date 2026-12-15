<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ApiError, assetService, maintenanceService, ticketService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import { todayISODate } from '@/types'
import type { Asset, MaintenanceRecord, Ticket } from '@/types'

const auth = useAuthStore()
const podeRegistrar = computed(() => auth.hasRole('admin', 'tecnico'))
const podeExcluir = computed(() => auth.hasRole('admin'))

const filtros = reactive({
  asset_id: null as number | null,
  problem: '',
  date_from: '',
  date_to: '',
})
const manutencoes = ref<MaintenanceRecord[]>([])
const ativos = ref<Asset[]>([])
const carregando = ref(true)
const carregandoAtivos = ref(false)
const erro = ref('')
const erroAtivos = ref('')
const sucesso = ref('')

const opcoesAtivos = computed(() =>
  ativos.value.map((ativo) => ({
    title: `${ativo.code} · ${ativo.manufacturer} ${ativo.model}`,
    value: ativo.id,
  })),
)
const temFiltro = computed(
  () => !!(filtros.asset_id || filtros.problem || filtros.date_from || filtros.date_to),
)

const headers = [
  { title: 'Equipamento', key: 'asset', sortable: false },
  { title: 'Problema', key: 'problem', sortable: false },
  { title: 'Data da intervenção', key: 'intervention_date', sortable: false },
  { title: 'Técnico', key: 'technician', sortable: false },
  { title: 'Chamado', key: 'ticket', sortable: false },
  { title: 'Ações', key: 'actions', sortable: false, align: 'end' as const },
]

let ultimaRequisicao = 0

async function carregar(): Promise<void> {
  const id = ++ultimaRequisicao
  carregando.value = true
  erro.value = ''
  try {
    manutencoes.value = await maintenanceService.list({
      asset_id: filtros.asset_id ?? undefined,
      problem: filtros.problem,
      date_from: filtros.date_from || undefined,
      date_to: filtros.date_to || undefined,
    })
  } catch (error) {
    if (id !== ultimaRequisicao) return
    erro.value =
      error instanceof ApiError ? error.message : 'Não foi possível carregar as manutenções.'
  } finally {
    if (id === ultimaRequisicao) carregando.value = false
  }
}

async function carregarAtivos(): Promise<void> {
  carregandoAtivos.value = true
  erroAtivos.value = ''
  try {
    const response = await assetService.list({ per_page: 1000 })
    ativos.value = response.data
  } catch (error) {
    erroAtivos.value =
      error instanceof ApiError ? error.message : 'Não foi possível carregar os equipamentos.'
  } finally {
    carregandoAtivos.value = false
  }
}

let timer: ReturnType<typeof setTimeout> | undefined
watch(filtros, () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    void carregar()
  }, 400)
})

function limparFiltros(): void {
  filtros.asset_id = null
  filtros.problem = ''
  filtros.date_from = ''
  filtros.date_to = ''
}

function formatarData(value: string): string {
  const date = value.slice(0, 10)
  return new Intl.DateTimeFormat('pt-BR').format(new Date(`${date}T00:00:00`))
}

function nomeAtivo(manutencao: MaintenanceRecord): string {
  return manutencao.asset
    ? `${manutencao.asset.code} · ${manutencao.asset.model}`
    : `Ativo #${manutencao.asset_id}`
}

function podeEditar(manutencao: MaintenanceRecord): boolean {
  return (
    auth.hasRole('admin') ||
    (auth.hasRole('tecnico') && manutencao.technician_id === auth.user?.id)
  )
}

const dialogFormulario = ref(false)
const manutencaoEditando = ref<MaintenanceRecord | null>(null)
const salvando = ref(false)
const excluindoId = ref<number | null>(null)
const erroFormulario = ref('')
const errosCampo = ref<Record<string, string>>({})
const formulario = reactive({
  asset_id: null as number | null,
  ticket_id: null as number | null,
  problem: '',
  intervention_date: todayISODate(),
  procedure: '',
  result: '',
})

const chamados = ref<Ticket[]>([])
const carregandoChamados = ref(false)
const erroChamados = ref('')
let requisicaoChamados = 0

const opcoesChamados = computed(() => {
  const options = chamados.value.map((chamado) => ({
    title: `${chamado.protocol} · ${chamado.title}`,
    value: chamado.id,
  }))
  if (
    formulario.ticket_id &&
    !options.some((option) => option.value === formulario.ticket_id)
  ) {
    options.push({
      title: `Chamado #${formulario.ticket_id}`,
      value: formulario.ticket_id,
    })
  }
  return [{ title: 'Sem chamado vinculado', value: null }, ...options]
})

async function carregarChamados(assetId: number | null): Promise<void> {
  const id = ++requisicaoChamados
  chamados.value = []
  erroChamados.value = ''
  if (assetId === null) {
    carregandoChamados.value = false
    return
  }

  carregandoChamados.value = true
  erroFormulario.value = ''
  try {
    const response = await ticketService.list({ asset_id: assetId })
    if (id === requisicaoChamados) chamados.value = response.data
  } catch (error) {
    if (id !== requisicaoChamados) return
    erroChamados.value =
      error instanceof ApiError ? error.message : 'Não foi possível carregar os chamados do ativo.'
  } finally {
    if (id === requisicaoChamados) carregandoChamados.value = false
  }
}

function selecionarAtivo(assetId: number | null): void {
  formulario.asset_id = assetId
  formulario.ticket_id = null
  void carregarChamados(assetId)
}

function limparFormulario(): void {
  manutencaoEditando.value = null
  formulario.asset_id = null
  formulario.ticket_id = null
  formulario.problem = ''
  formulario.intervention_date = todayISODate()
  formulario.procedure = ''
  formulario.result = ''
  errosCampo.value = {}
  erroFormulario.value = ''
  erroChamados.value = ''
  requisicaoChamados += 1
  carregandoChamados.value = false
  chamados.value = []
}

function abrirCriacao(): void {
  limparFormulario()
  dialogFormulario.value = true
}

function abrirEdicao(manutencao: MaintenanceRecord): void {
  limparFormulario()
  manutencaoEditando.value = manutencao
  formulario.asset_id = manutencao.asset_id
  formulario.ticket_id = manutencao.ticket_id
  formulario.problem = manutencao.problem
  formulario.intervention_date = manutencao.intervention_date.slice(0, 10)
  formulario.procedure = manutencao.procedure ?? ''
  formulario.result = manutencao.result ?? ''
  dialogFormulario.value = true
  void carregarChamados(manutencao.asset_id)
}

function payload() {
  return {
    problem: formulario.problem.trim(),
    intervention_date: formulario.intervention_date,
    procedure: formulario.procedure.trim() || null,
    result: formulario.result.trim() || null,
    ticket_id: formulario.ticket_id,
  }
}

function validarFormulario(): boolean {
  const errors: Record<string, string> = {}
  if (!formulario.asset_id && !manutencaoEditando.value) {
    errors.asset_id = 'Selecione um equipamento.'
  }
  if (!formulario.problem.trim()) errors.problem = 'Informe o problema identificado.'
  if (!formulario.intervention_date) errors.intervention_date = 'Informe a data da intervenção.'
  errosCampo.value = errors
  return Object.keys(errors).length === 0
}

async function salvar(): Promise<void> {
  erroFormulario.value = ''
  sucesso.value = ''
  if (!validarFormulario()) return

  salvando.value = true
  try {
    const dados = payload()
    if (manutencaoEditando.value) {
      await maintenanceService.update(manutencaoEditando.value.id, dados)
      sucesso.value = 'Manutenção atualizada com sucesso.'
    } else {
      await maintenanceService.create(formulario.asset_id!, dados)
      sucesso.value = 'Manutenção registrada com sucesso.'
    }
    dialogFormulario.value = false
    await carregar()
  } catch (error) {
    if (error instanceof ApiError && error.isValidation) {
      errosCampo.value = Object.fromEntries(
        Object.entries(error.errors).map(([field, messages]) => [field, messages[0] ?? '']),
      )
      erroFormulario.value = 'Revise os campos destacados.'
    } else {
      erroFormulario.value =
        error instanceof ApiError ? error.message : 'Não foi possível salvar a manutenção.'
    }
  } finally {
    salvando.value = false
  }
}

async function excluir(manutencao: MaintenanceRecord): Promise<void> {
  if (!window.confirm(`Excluir permanentemente a manutenção do ativo ${nomeAtivo(manutencao)}?`)) {
    return
  }

  excluindoId.value = manutencao.id
  erro.value = ''
  sucesso.value = ''
  try {
    await maintenanceService.delete(manutencao.id)
    manutencoes.value = manutencoes.value.filter((item) => item.id !== manutencao.id)
    sucesso.value = 'Manutenção excluída com sucesso.'
  } catch (error) {
    erro.value =
      error instanceof ApiError ? error.message : 'Não foi possível excluir a manutenção.'
  } finally {
    excluindoId.value = null
  }
}

onMounted(() => {
  void carregar()
  void carregarAtivos()
})
</script>

<template>
  <div class="d-flex flex-wrap align-center ga-3 mb-4">
    <div>
      <h1 class="text-headline-small font-weight-bold ma-0">Manutenções</h1>
      <p class="text-body-medium text-medium-emphasis ma-0">
        {{ manutencoes.length }}
        {{ manutencoes.length === 1 ? 'manutenção encontrada' : 'manutenções encontradas' }}
      </p>
    </div>
    <v-spacer />
    <v-btn
      v-if="podeRegistrar"
      color="primary"
      prepend-icon="mdi-plus"
      size="large"
      @click="abrirCriacao"
    >
      Registrar manutenção
    </v-btn>
  </div>

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
    {{ erro }}
    <template #append>
      <v-btn variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>
  <v-alert v-if="erroAtivos" type="warning" variant="tonal" class="mb-4">
    {{ erroAtivos }}
    <template #append>
      <v-btn variant="text" :loading="carregandoAtivos" @click="carregarAtivos">
        Recarregar equipamentos
      </v-btn>
    </template>
  </v-alert>
  <v-alert v-if="sucesso" type="success" variant="tonal" closable class="mb-4">
    {{ sucesso }}
  </v-alert>

  <v-card class="pa-4 mb-4">
    <div class="filtros">
      <v-text-field
        v-model="filtros.problem"
        label="Buscar por problema"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
      />
      <v-select
        v-model="filtros.asset_id"
        :items="opcoesAtivos"
        label="Equipamento"
        :loading="carregandoAtivos"
        clearable
        hide-details
      />
      <v-text-field v-model="filtros.date_from" label="De" type="date" hide-details />
      <v-text-field v-model="filtros.date_to" label="Até" type="date" hide-details />
      <v-btn
        variant="text"
        icon="mdi-filter-off-outline"
        title="Limpar filtros"
        :disabled="!temFiltro"
        @click="limparFiltros"
      />
    </div>
  </v-card>

  <v-card v-if="carregando" class="pa-4">
    <LoadingSkeleton type="table" label="Carregando manutenções..." />
  </v-card>

  <v-card v-else>
    <v-data-table :headers="headers" :items="manutencoes" item-value="id">
      <template #item.asset="{ item }">
        <div class="font-weight-medium">{{ nomeAtivo(item) }}</div>
      </template>

      <template #item.problem="{ item }">
        <div class="problem-cell">{{ item.problem }}</div>
      </template>

      <template #item.intervention_date="{ item }">
        {{ formatarData(item.intervention_date) }}
      </template>

      <template #item.technician="{ item }">
        {{ item.technician?.name ?? `Usuário #${item.technician_id}` }}
      </template>

      <template #item.ticket="{ item }">
        {{ item.ticket?.protocol ?? (item.ticket_id ? `Chamado #${item.ticket_id}` : '—') }}
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-1">
          <v-btn
            v-if="podeEditar(item)"
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            aria-label="Editar manutenção"
            @click="abrirEdicao(item)"
          />
          <v-btn
            v-if="podeExcluir"
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            aria-label="Excluir manutenção"
            :loading="excluindoId === item.id"
            @click="excluir(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="py-10 text-center">
          <v-icon icon="mdi-wrench-outline" size="48" color="secondary" />
          <p class="mt-3 mb-0 font-weight-medium">Nenhuma manutenção encontrada</p>
          <p class="text-body-medium text-medium-emphasis ma-0">
            {{ temFiltro ? 'Tente mudar ou limpar os filtros.' : 'Ainda não há manutenções registradas.' }}
          </p>
        </div>
      </template>
    </v-data-table>
  </v-card>

  <v-dialog
    v-model="dialogFormulario"
    max-width="680"
    :persistent="salvando || carregandoChamados"
  >
    <v-card class="pa-6">
      <h2 class="text-title-large font-weight-bold mb-4">
        {{ manutencaoEditando ? 'Editar manutenção' : 'Registrar manutenção' }}
      </h2>

      <v-form @submit.prevent="salvar">
        <template v-if="!manutencaoEditando">
          <LoadingSkeleton
            v-if="carregandoAtivos"
            type="list-item"
            label="Carregando equipamentos..."
          />
          <v-select
            v-else
            v-model="formulario.asset_id"
            :items="opcoesAtivos"
            label="Equipamento *"
            :error-messages="errosCampo.asset_id"
            @update:model-value="selecionarAtivo"
          />
        </template>
        <v-text-field
          v-else
          :model-value="nomeAtivo(manutencaoEditando)"
          label="Equipamento"
          readonly
        />

        <LoadingSkeleton
          v-if="carregandoChamados"
          type="list-item"
          label="Carregando chamados do equipamento..."
        />
        <v-select
          v-else
          v-model="formulario.ticket_id"
          :items="opcoesChamados"
          label="Chamado relacionado"
          :disabled="formulario.asset_id === null"
          clearable
        />

        <v-alert v-if="erroChamados" type="warning" variant="tonal" class="mb-4">
          {{ erroChamados }}
          <template #append>
            <v-btn
              variant="text"
              @click="carregarChamados(formulario.asset_id)"
            >
              Tentar novamente
            </v-btn>
          </template>
        </v-alert>

        <v-text-field
          v-model="formulario.problem"
          label="Problema identificado *"
          :error-messages="errosCampo.problem"
        />
        <v-text-field
          v-model="formulario.intervention_date"
          label="Data da intervenção *"
          type="date"
          :error-messages="errosCampo.intervention_date"
        />
        <v-textarea
          v-model="formulario.procedure"
          label="Procedimento realizado"
          rows="3"
          auto-grow
          :error-messages="errosCampo.procedure"
        />
        <v-textarea
          v-model="formulario.result"
          label="Resultado"
          rows="3"
          auto-grow
          :error-messages="errosCampo.result"
        />

        <v-alert v-if="erroFormulario" type="error" variant="tonal" class="mb-4">
          {{ erroFormulario }}
        </v-alert>

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="text" :disabled="salvando" @click="dialogFormulario = false">
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            type="submit"
            :loading="salvando"
            :disabled="carregandoAtivos || carregandoChamados"
          >
            {{ manutencaoEditando ? 'Salvar alterações' : 'Registrar manutenção' }}
          </v-btn>
        </div>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.filtros {
  display: grid;
  grid-template-columns: 2fr 2fr 1fr 1fr auto;
  gap: 12px;
  align-items: center;
}

.problem-cell {
  max-width: 360px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 960px) {
  .filtros {
    grid-template-columns: 1fr 1fr auto;
  }
}

@media (max-width: 600px) {
  .filtros {
    grid-template-columns: 1fr auto;
  }
}
</style>
