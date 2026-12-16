<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, assetService, ticketService, userService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import {
  TICKET_PRIORITY_LABEL,
  TICKET_PRIORITY_OPTIONS,
  TICKET_STATUS_LABEL,
  TICKET_STATUS_OPTIONS,
} from '@/types'
import type {
  Asset,
  Ticket,
  TicketPayload,
  TicketPriority,
  TicketStatus,
  TicketUpdatePayload,
  TicketUpdateStatus,
  User,
} from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const podeGerenciar = computed(() => auth.hasRole('admin', 'tecnico'))

function queryString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function statusValido(value: string): value is TicketStatus {
  return TICKET_STATUS_OPTIONS.some((option) => option.value === value)
}

function prioridadeValida(value: string): value is TicketPriority {
  return TICKET_PRIORITY_OPTIONS.some((option) => option.value === value)
}

const query = route.query
const filtros = reactive({
  search: queryString(query.search),
  status: (statusValido(query.status as string) ? query.status : '') as TicketStatus | '',
  priority: (prioridadeValida(query.priority as string) ? query.priority : '') as TicketPriority | '',
  asset_id: queryString(query.asset_id),
})
const page = ref(Math.max(1, Number(query.page) || 1))
const perPage = ref(10)

const chamados = ref<Ticket[]>([])
const ativos = ref<Asset[]>([])
const usuarios = ref<User[]>([])
const carregando = ref(false)
const carregandoAtivos = ref(false)
const erro = ref('')
const chamadosInvalidos = ref(0)
const erroAtivos = ref('')
const sucesso = ref('')
const erroAcao = ref('')
const salvando = ref(false)
const carregandoEquipe = ref(false)
const encerrandoId = ref<number | null>(null)
const excluindoId = ref<number | null>(null)

const dialogNovo = ref(false)
const dialogEditar = ref(false)
const dialogDetalhe = ref(false)
const chamadoSelecionado = ref<Ticket | null>(null)
const errosFormulario = ref<Record<string, string>>({})

const novoChamado = reactive({
  asset_id: null as number | null,
  title: '',
  description: '',
})

const edicao = reactive({
  status: '' as TicketUpdateStatus | '',
  priority: '' as TicketPriority | '',
  assigned_to: null as number | null,
})

const opcoesStatus = [{ title: 'Todas as situações', value: '' }, ...TICKET_STATUS_OPTIONS]
const statusEditaveis: TicketUpdateStatus[] = [
  'aberto',
  'em_andamento',
  'aguardando',
  'resolvido',
]
const opcoesStatusEdicao = statusEditaveis.map((value) => ({
  title: TICKET_STATUS_LABEL[value],
  value,
}))
const opcoesPrioridade = [{ title: 'Todas as prioridades', value: '' }, ...TICKET_PRIORITY_OPTIONS]
const opcoesAtivos = computed(() => [
  { title: 'Todos os equipamentos', value: '' },
  ...ativos.value.map((ativo) => ({
    title: `${ativo.code} · ${ativo.manufacturer} ${ativo.model}`,
    value: String(ativo.id),
  })),
])
const equipe = computed(() =>
  usuarios.value.filter((usuario) => usuario.active && ['admin', 'tecnico'].includes(usuario.role)),
)
const opcoesEquipe = computed(() => {
  const options = equipe.value.map((usuario) => ({ title: usuario.name, value: usuario.id }))
  const atual = chamadoSelecionado.value?.assigned_to
  if (atual && !options.some((option) => option.value === atual)) {
    options.push({
      title: chamadoSelecionado.value?.assigned_to_user?.name ?? `Usuário #${atual}`,
      value: atual,
    })
  }
  return [{ title: 'Sem responsável', value: null }, ...options]
})

const chamadosFiltrados = computed(() => {
  const termo = filtros.search.trim().toLocaleLowerCase()
  return chamados.value.filter((chamado) => {
    const busca = !termo || [
      chamado.protocol,
      chamado.title,
      chamado.description,
      chamado.asset?.code ?? '',
      chamado.asset?.model ?? '',
    ].some((value) => value.toLocaleLowerCase().includes(termo))
    const status = !filtros.status || chamado.status === filtros.status
    const priority = !filtros.priority || chamado.priority === filtros.priority
    const asset = !filtros.asset_id || chamado.asset_id === Number(filtros.asset_id)
    return busca && status && priority && asset
  })
})

const total = computed(() => chamadosFiltrados.value.length)
const itensDaPagina = computed(() => {
  const inicio = (page.value - 1) * perPage.value
  return chamadosFiltrados.value.slice(inicio, inicio + perPage.value)
})
const temFiltro = computed(
  () => !!(filtros.search || filtros.status || filtros.priority || filtros.asset_id),
)

const headers = [
  { title: 'Protocolo', key: 'protocol', sortable: false },
  { title: 'Chamado', key: 'title', sortable: false },
  { title: 'Equipamento', key: 'asset', sortable: false },
  { title: 'Prioridade', key: 'priority', sortable: false },
  { title: 'Situação', key: 'status', sortable: false },
  { title: 'Responsável', key: 'assigned_to', sortable: false },
  { title: 'Abertura', key: 'created_at', sortable: false },
  { title: 'Ações', key: 'actions', sortable: false, align: 'end' as const },
]

let ultimaRequisicao = 0

async function carregar(): Promise<void> {
  const id = ++ultimaRequisicao
  carregando.value = true
  erro.value = ''
  chamadosInvalidos.value = 0
  try {
    const res = await ticketService.list({
      status: filtros.status,
      priority: filtros.priority,
      asset_id: filtros.asset_id ? Number(filtros.asset_id) : undefined,
    })
    if (id !== ultimaRequisicao) return
    chamados.value = res.data
    chamadosInvalidos.value = res.invalidRecords
  } catch (error) {
    if (id !== ultimaRequisicao) return
    chamados.value = []
    erro.value = error instanceof ApiError ? error.message : 'Erro ao carregar os chamados.'
  } finally {
    if (id === ultimaRequisicao) carregando.value = false
  }
}

async function carregarAtivos(): Promise<void> {
  carregandoAtivos.value = true
  erroAtivos.value = ''
  try {
    const res = await assetService.list({ per_page: 1000 })
    ativos.value = res.data
  } catch (error) {
    erroAtivos.value =
      error instanceof ApiError ? error.message : 'Não foi possível carregar os equipamentos.'
  } finally {
    carregandoAtivos.value = false
  }
}

function sincronizarUrl(): void {
  const query: Record<string, string> = {}
  if (filtros.search) query.search = filtros.search
  if (filtros.status) query.status = filtros.status
  if (filtros.priority) query.priority = filtros.priority
  if (filtros.asset_id) query.asset_id = filtros.asset_id
  if (page.value > 1) query.page = String(page.value)
  router.replace({ query })
}

let timer: ReturnType<typeof setTimeout> | undefined
watch(filtros, () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    page.value = 1
    sincronizarUrl()
    carregar()
  }, 400)
})

function mudarPagina(nova: number): void {
  page.value = nova
  sincronizarUrl()
}

function mudarPorPagina(nova: number): void {
  perPage.value = nova
  page.value = 1
  sincronizarUrl()
}

function limparFiltros(): void {
  filtros.search = ''
  filtros.status = ''
  filtros.priority = ''
  filtros.asset_id = ''
}

function formatarData(data: string | null): string {
  if (!data) return '—'
  const date = new Date(data)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(date)
}

function nomeAutor(chamado: Ticket): string {
  return (
    chamado.opened_by_user?.name ??
    (chamado.opened_by ? `Usuário #${chamado.opened_by}` : 'Usuário não identificado')
  )
}

function corSituacao(status: TicketStatus): string {
  if (status === 'aberto') return 'warning'
  if (status === 'em_andamento') return 'info'
  if (status === 'aguardando') return 'secondary'
  if (status === 'resolvido' || status === 'fechado' || status === 'encerrado') return 'success'
  return 'default'
}

function corPrioridade(priority: TicketPriority | null): string {
  if (priority === 'urgente') return 'error'
  if (priority === 'alta') return 'warning'
  if (priority === 'media') return 'info'
  return 'default'
}

function nomeResponsavel(chamado: Ticket): string {
  return chamado.assigned_to_user?.name ?? 'Não atribuído'
}

function abrirDetalhe(_event: Event, row: { item: Ticket }): void {
  chamadoSelecionado.value = row.item
  dialogDetalhe.value = true
}

function limparNovoChamado(): void {
  novoChamado.asset_id = null
  novoChamado.title = ''
  novoChamado.description = ''
  errosFormulario.value = {}
}

function abrirCriacao(): void {
  sucesso.value = ''
  erroAcao.value = ''
  limparNovoChamado()
  dialogNovo.value = true
}

function validarNovoChamado(): boolean {
  const errors: Record<string, string> = {}
  if (!novoChamado.asset_id) errors.asset_id = 'Selecione um equipamento.'
  if (!novoChamado.title.trim()) errors.title = 'Informe o título do chamado.'
  if (!novoChamado.description.trim()) errors.description = 'Descreva o problema.'
  errosFormulario.value = errors
  return Object.keys(errors).length === 0
}

async function criarChamado(): Promise<void> {
  erroAcao.value = ''
  sucesso.value = ''
  if (!validarNovoChamado()) return

  salvando.value = true
  try {
    const payload: TicketPayload = {
      asset_id: novoChamado.asset_id!,
      title: novoChamado.title.trim(),
      description: novoChamado.description.trim(),
    }
    await ticketService.create(payload)
    dialogNovo.value = false
    sucesso.value = 'Chamado criado com sucesso.'
    page.value = 1
    await carregar()
  } catch (error) {
    if (error instanceof ApiError && error.isValidation) {
      errosFormulario.value = Object.fromEntries(
        Object.entries(error.errors).map(([field, messages]) => [field, messages[0] ?? '']),
      )
      erroAcao.value = 'Revise os campos destacados.'
    } else {
      erroAcao.value =
        error instanceof ApiError ? error.message : 'Não foi possível criar o chamado.'
    }
  } finally {
    salvando.value = false
  }
}

async function abrirEdicao(chamado: Ticket): Promise<void> {
  chamadoSelecionado.value = chamado
  edicao.status = statusEditaveis.find((status) => status === chamado.status) ?? ''
  edicao.priority = chamado.priority ?? ''
  edicao.assigned_to = chamado.assigned_to
  erroAcao.value = ''
  sucesso.value = ''
  dialogEditar.value = true

  carregandoEquipe.value = true
  try {
    usuarios.value = await userService.list()
  } catch (error) {
    erroAcao.value =
      error instanceof ApiError ? error.message : 'Não foi possível carregar a equipe.'
  } finally {
    carregandoEquipe.value = false
  }
}

async function salvarEdicao(): Promise<void> {
  const chamado = chamadoSelecionado.value
  if (!chamado) return

  const payload: TicketUpdatePayload = {}
  if (edicao.status && edicao.status !== chamado.status) payload.status = edicao.status
  if (edicao.priority && edicao.priority !== chamado.priority) payload.priority = edicao.priority
  if (edicao.assigned_to !== chamado.assigned_to) payload.assigned_to = edicao.assigned_to
  if (Object.keys(payload).length === 0) {
    dialogEditar.value = false
    return
  }

  salvando.value = true
  erroAcao.value = ''
  sucesso.value = ''
  try {
    await ticketService.update(chamado.id, payload)
    dialogEditar.value = false
    sucesso.value = 'Chamado atualizado com sucesso.'
    await carregar()
  } catch (error) {
    erroAcao.value =
      error instanceof ApiError
        ? error.isValidation
          ? (Object.values(error.errors).flat()[0] ?? error.message)
          : error.message
        : 'Não foi possível atualizar o chamado.'
  } finally {
    salvando.value = false
  }
}

async function encerrarChamado(chamado: Ticket): Promise<void> {
  if (!window.confirm(`Deseja encerrar o chamado ${chamado.protocol}?`)) return

  encerrandoId.value = chamado.id
  erroAcao.value = ''
  sucesso.value = ''
  try {
    await ticketService.close(chamado.id)
    sucesso.value = 'Chamado encerrado com sucesso.'
    await carregar()
  } catch (error) {
    erroAcao.value =
      error instanceof ApiError ? error.message : 'Não foi possível encerrar o chamado.'
  } finally {
    encerrandoId.value = null
  }
}

async function excluirChamado(chamado: Ticket): Promise<void> {
  if (!window.confirm(`Excluir permanentemente o chamado ${chamado.protocol}?`)) return

  excluindoId.value = chamado.id
  erroAcao.value = ''
  sucesso.value = ''
  try {
    await ticketService.delete(chamado.id)
    if (chamadoSelecionado.value?.id === chamado.id) dialogDetalhe.value = false
    sucesso.value = 'Chamado excluído com sucesso.'
    await carregar()
  } catch (error) {
    erroAcao.value =
      error instanceof ApiError ? error.message : 'Não foi possível excluir o chamado.'
  } finally {
    excluindoId.value = null
  }
}

function estaEncerrado(chamado: Ticket): boolean {
  return (
    chamado.closed_at !== null ||
    chamado.status === 'fechado' ||
    chamado.status === 'encerrado'
  )
}

onMounted(() => {
  carregar()
  carregarAtivos()
})
</script>

<template>
  <div class="d-flex flex-wrap align-center ga-3 mb-4">
    <div>
      <h1 class="text-headline-small font-weight-bold ma-0">Chamados</h1>
      <p class="text-body-medium text-medium-emphasis ma-0">
        {{ total }} {{ total === 1 ? 'chamado encontrado' : 'chamados encontrados' }}
      </p>
    </div>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-plus" size="large" @click="abrirCriacao">
      Novo chamado
    </v-btn>
  </div>

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
    {{ erro }}
    <template #append>
      <v-btn variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>
  <v-alert v-if="chamadosInvalidos" type="warning" variant="tonal" class="mb-4">
    {{ chamadosInvalidos }}
    {{ chamadosInvalidos === 1 ? 'chamado foi ignorado' : 'chamados foram ignorados' }}
    porque a API retornou dados inválidos. Os detalhes estão no console do navegador.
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
  <v-alert v-if="erroAcao" type="error" variant="tonal" closable class="mb-4">
    {{ erroAcao }}
  </v-alert>

  <v-card class="pa-4 mb-4">
    <div class="filtros">
      <v-text-field
        v-model="filtros.search"
        class="filtros__busca"
        label="Buscar por protocolo, título ou descrição"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
      />
      <v-select v-model="filtros.status" :items="opcoesStatus" label="Situação" hide-details />
      <v-select
        v-model="filtros.priority"
        :items="opcoesPrioridade"
        label="Prioridade"
        hide-details
      />
      <LoadingSkeleton
        v-if="carregandoAtivos"
        class="filtros__ativo-skeleton"
        type="list-item"
        label="Carregando equipamentos..."
      />
      <v-select
        v-else
        v-model="filtros.asset_id"
        :items="opcoesAtivos"
        label="Equipamento"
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

  <v-card v-if="carregando" class="pa-4">
    <LoadingSkeleton type="table" label="Carregando chamados..." />
  </v-card>

  <v-card v-else>
    <v-data-table-server
      :headers="headers"
      :items="itensDaPagina"
      :items-length="total"
      :page="page"
      :items-per-page="perPage"
      :items-per-page-options="[10, 20, 50]"
      class="bg-transparent"
      @update:page="mudarPagina"
      @update:items-per-page="mudarPorPagina"
      @click:row="abrirDetalhe"
    >
      <template #item.protocol="{ item }">
        <span class="font-weight-bold">{{ item.protocol }}</span>
      </template>

      <template #item.title="{ item }">
        <div class="font-weight-medium">{{ item.title }}</div>
        <div class="text-body-small text-medium-emphasis description-preview">
          {{ item.description }}
        </div>
      </template>

      <template #item.asset="{ item }">
        <div>{{ item.asset?.code ?? `Ativo #${item.asset_id}` }}</div>
        <div v-if="item.asset?.model" class="text-body-small text-medium-emphasis">
          {{ item.asset.model }}
        </div>
      </template>

      <template #item.priority="{ item }">
        <v-chip
          :color="corPrioridade(item.priority)"
          size="small"
          variant="tonal"
        >
          {{ item.priority ? TICKET_PRIORITY_LABEL[item.priority] : 'Não definida' }}
        </v-chip>
      </template>

      <template #item.status="{ item }">
        <v-chip :color="corSituacao(item.status)" size="small" variant="tonal">
          {{ TICKET_STATUS_LABEL[item.status] }}
        </v-chip>
      </template>

      <template #item.assigned_to="{ item }">
        {{ nomeResponsavel(item) }}
      </template>

      <template #item.created_at="{ item }">{{ formatarData(item.created_at) }}</template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-1">
          <v-btn
            icon="mdi-eye-outline"
            size="small"
            variant="text"
            aria-label="Ver chamado"
            @click.stop="abrirDetalhe($event, { item })"
          />
          <v-btn
            v-if="podeGerenciar && !estaEncerrado(item)"
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            aria-label="Gerenciar chamado"
            @click.stop="abrirEdicao(item)"
          />
          <v-btn
            v-if="podeGerenciar && !estaEncerrado(item)"
            icon="mdi-check-circle-outline"
            size="small"
            variant="text"
            color="success"
            aria-label="Encerrar chamado"
            :loading="encerrandoId === item.id"
            @click.stop="encerrarChamado(item)"
          />
          <v-btn
            v-if="podeGerenciar"
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            aria-label="Excluir chamado"
            :loading="excluindoId === item.id"
            @click.stop="excluirChamado(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="py-10 text-center">
          <v-icon icon="mdi-clipboard-text-outline" size="48" color="secondary" />
          <p class="mt-3 mb-0 font-weight-medium">Nenhum chamado encontrado</p>
          <p class="text-body-medium text-medium-emphasis ma-0">
            {{ temFiltro ? 'Tente mudar ou limpar os filtros.' : 'Ainda não há chamados cadastrados.' }}
          </p>
        </div>
      </template>
    </v-data-table-server>
  </v-card>

  <v-dialog v-model="dialogNovo" max-width="640" :persistent="salvando">
    <v-card class="pa-6">
      <h2 class="text-title-large font-weight-bold mb-4">Novo chamado</h2>
      <v-form @submit.prevent="criarChamado">
        <LoadingSkeleton
          v-if="carregandoAtivos"
          type="list-item"
          label="Carregando equipamentos..."
        />
        <v-select
          v-else
          v-model="novoChamado.asset_id"
          :items="ativos.map((ativo) => ({ title: `${ativo.code} · ${ativo.manufacturer} ${ativo.model}`, value: ativo.id }))"
          label="Equipamento *"
          :error-messages="errosFormulario.asset_id"
          @update:model-value="errosFormulario.asset_id = ''"
        />
        <v-text-field
          v-model="novoChamado.title"
          label="Título *"
          maxlength="200"
          :error-messages="errosFormulario.title"
          @update:model-value="errosFormulario.title = ''"
        />
        <v-textarea
          v-model="novoChamado.description"
          label="Descrição do problema *"
          rows="4"
          auto-grow
          :error-messages="errosFormulario.description"
          @update:model-value="errosFormulario.description = ''"
        />
        <v-alert v-if="erroAcao" type="error" variant="tonal" class="mb-4">
          {{ erroAcao }}
        </v-alert>
        <div class="d-flex justify-end ga-2 mt-2">
          <v-btn variant="text" :disabled="salvando" @click="dialogNovo = false">Cancelar</v-btn>
          <v-btn color="primary" type="submit" :loading="salvando">Criar chamado</v-btn>
        </div>
      </v-form>
    </v-card>
  </v-dialog>

  <v-dialog
    v-model="dialogEditar"
    max-width="560"
    :persistent="salvando || carregandoEquipe"
  >
    <v-card class="pa-6">
      <h2 class="text-title-large font-weight-bold mb-1">Gerenciar chamado</h2>
      <p class="text-body-medium text-medium-emphasis mb-4">
        {{ chamadoSelecionado?.protocol }} · {{ chamadoSelecionado?.title }}
      </p>
      <LoadingSkeleton
        v-if="carregandoEquipe"
        type="article"
        label="Carregando equipe..."
      />
      <template v-else>
        <v-select
          v-model="edicao.status"
          :items="opcoesStatusEdicao"
          label="Situação"
        />
        <v-select v-model="edicao.priority" :items="TICKET_PRIORITY_OPTIONS" label="Prioridade" />
        <v-select
          v-model="edicao.assigned_to"
          :items="opcoesEquipe"
          label="Responsável"
          item-title="title"
          item-value="value"
        />
      </template>
      <v-alert v-if="erroAcao" type="error" variant="tonal" class="mb-4">
        {{ erroAcao }}
      </v-alert>
      <div class="d-flex justify-end ga-2 mt-2">
        <v-btn
          variant="text"
          :disabled="salvando || carregandoEquipe"
          @click="dialogEditar = false"
        >
          Cancelar
        </v-btn>
        <v-btn
          color="primary"
          :loading="salvando"
          :disabled="carregandoEquipe"
          @click="salvarEdicao"
        >
          Salvar alterações
        </v-btn>
      </div>
    </v-card>
  </v-dialog>

  <v-dialog v-model="dialogDetalhe" max-width="640">
    <v-card v-if="chamadoSelecionado" class="pa-6">
      <div class="d-flex align-start ga-3 mb-4">
        <div>
          <div class="text-body-medium text-medium-emphasis">{{ chamadoSelecionado.protocol }}</div>
          <h2 class="text-title-large font-weight-bold">{{ chamadoSelecionado.title }}</h2>
        </div>
        <v-spacer />
        <v-btn icon="mdi-close" variant="text" aria-label="Fechar" @click="dialogDetalhe = false" />
      </div>
      <div class="d-flex flex-wrap ga-2 mb-4">
        <v-chip :color="corSituacao(chamadoSelecionado.status)" variant="tonal">
          {{ TICKET_STATUS_LABEL[chamadoSelecionado.status] }}
        </v-chip>
        <v-chip :color="corPrioridade(chamadoSelecionado.priority)" variant="tonal">
          {{
            chamadoSelecionado.priority
              ? TICKET_PRIORITY_LABEL[chamadoSelecionado.priority]
              : 'Prioridade não definida'
          }}
        </v-chip>
      </div>
      <p class="text-body-medium text-pre-wrap">{{ chamadoSelecionado.description }}</p>
      <v-divider class="my-4" />
      <div class="detail-grid text-body-medium">
        <div><strong>Equipamento</strong><br />{{ chamadoSelecionado.asset?.code ?? `Ativo #${chamadoSelecionado.asset_id}` }}</div>
        <div><strong>Responsável</strong><br />{{ nomeResponsavel(chamadoSelecionado) }}</div>
        <div><strong>Aberto por</strong><br />{{ nomeAutor(chamadoSelecionado) }}</div>
        <div><strong>Data de abertura</strong><br />{{ formatarData(chamadoSelecionado.created_at) }}</div>
      </div>
      <div class="d-flex justify-end mt-6">
        <v-btn variant="text" @click="dialogDetalhe = false">Fechar</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1.5fr auto;
  gap: 12px;
  align-items: center;
}

.description-preview {
  max-width: 360px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.text-pre-wrap {
  white-space: pre-wrap;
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
  .filtros,
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

:deep(tbody tr) {
  cursor: pointer;
}
</style>
