<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, assetService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import AssetStatusChip from '@/components/common/AssetStatusChip.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import type { Asset } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const id = computed(() => Number(route.params.id))

const ativo = ref<Asset | null>(null)
const carregando = ref(true)
const erro = ref('')
const naoEncontrado = ref(false)

const baixado = computed(() => ativo.value?.status === 'baixado' || !!ativo.value?.deleted_at)
const podeExcluir = computed(() => auth.hasRole('admin', 'tecnico'))
// Usuários de consulta só visualizam; ativos baixados mantêm apenas a opção de exclusão.
const podeAgir = computed(() => podeExcluir.value && !baixado.value)

const fmtData = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR') : '—'
const fmtDataHora = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'

// campos mostrados na seção "Dados do equipamento"
const dados = computed(() => {
  const a = ativo.value
  if (!a) return []
  const especificacoesComputador =
    a.category === 'computadores'
      ? [
          { rotulo: 'Placa de vídeo (GPU)', valor: a.gpu ?? '—' },
          { rotulo: 'Placa-mãe', valor: a.motherboard ?? '—' },
          { rotulo: 'VRAM', valor: a.vram ?? '—' },
          { rotulo: 'Processador', valor: a.processor ?? '—' },
          { rotulo: 'Memória RAM', valor: a.ram_gb === null ? '—' : `${a.ram_gb} GB` },
          { rotulo: 'Armazenamento', valor: a.storage_info ?? '—' },
          { rotulo: 'Sistema operacional', valor: a.operating_system ?? '—' },
        ]
      : []
  return [
    { rotulo: 'Tipo', valor: a.type },
    { rotulo: 'Categoria', valor: a.category },
    { rotulo: 'Fabricante', valor: a.manufacturer },
    { rotulo: 'Modelo', valor: a.model },
    ...especificacoesComputador,
    { rotulo: 'Localização', valor: a.location ?? '—' },
    { rotulo: 'Responsável', valor: a.responsible ?? '—' },
    { rotulo: 'Cadastrado em', valor: fmtDataHora(a.created_at) },
    { rotulo: 'Atualizado em', valor: fmtDataHora(a.updated_at) },
  ]
})

async function carregar() {
  carregando.value = true
  erro.value = ''
  naoEncontrado.value = false
  try {
    ativo.value = await assetService.get(id.value)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) naoEncontrado.value = true
    else erro.value = e instanceof ApiError ? e.message : 'Erro ao carregar o equipamento.'
  } finally {
    carregando.value = false
  }
}

// ---------- baixa ----------
const dialogExclusao = ref(false)
const excluindo = ref(false)
const erroExclusao = ref('')
const sucessoBaixa = ref('')
const dialogExcluirPermanente = ref(false)
const excluindoPermanentemente = ref(false)
const erroExclusaoPermanente = ref('')

function abrirExclusao() {
  erroExclusao.value = ''
  sucessoBaixa.value = ''
  dialogExclusao.value = true
}

async function confirmarExclusao() {
  if (!ativo.value) return

  excluindo.value = true
  erroExclusao.value = ''
  try {
    ativo.value = await assetService.retire(ativo.value)
    dialogExclusao.value = false
    sucessoBaixa.value = 'Equipamento baixado e mantido no histórico.'
  } catch (e) {
    erroExclusao.value = e instanceof ApiError ? e.message : 'Não foi possível dar baixa no equipamento.'
  } finally {
    excluindo.value = false
  }
}

function abrirExclusaoPermanente() {
  erroExclusaoPermanente.value = ''
  dialogExcluirPermanente.value = true
}

async function confirmarExclusaoPermanente() {
  if (!ativo.value) return

  excluindoPermanentemente.value = true
  erroExclusaoPermanente.value = ''
  try {
    await assetService.delete(ativo.value)
    await router.replace('/ativos')
  } catch (e) {
    erroExclusaoPermanente.value =
      e instanceof ApiError ? e.message : 'Não foi possível excluir o equipamento.'
  } finally {
    excluindoPermanentemente.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <div v-if="carregando" class="d-flex flex-column ga-4">
    <v-card class="pa-6">
      <LoadingSkeleton type="article" label="Carregando equipamento..." />
    </v-card>
    <v-card class="pa-6">
      <LoadingSkeleton type="article" label="Carregando detalhes do equipamento..." />
    </v-card>
  </div>

  <v-alert v-else-if="naoEncontrado" type="warning" variant="tonal">
    Equipamento não encontrado.
    <template #append>
      <v-btn variant="text" to="/ativos">Voltar à lista</v-btn>
    </template>
  </v-alert>

  <v-alert v-else-if="erro && !ativo" type="error" variant="tonal">
    {{ erro }}
    <template #append>
      <v-btn variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>

  <template v-else-if="ativo">
    <div class="d-flex flex-wrap align-center ga-3 mb-4">
      <v-btn icon="mdi-arrow-left" variant="text" to="/ativos" aria-label="Voltar para a lista" />
      <div>
        <h1 class="text-headline-small font-weight-bold ma-0">{{ ativo.code }}</h1>
        <p class="text-body-medium text-medium-emphasis ma-0">
          {{ ativo.manufacturer }} {{ ativo.model }}
        </p>
      </div>
      <AssetStatusChip :status="ativo.status" />
      <v-spacer />
      <template v-if="podeAgir">
        <v-btn
          :to="{ name: 'ativo-editar', params: { id: ativo.id } }"
          variant="tonal"
          prepend-icon="mdi-pencil-outline"
        >
          Editar
        </v-btn>
        <v-btn color="error" variant="tonal" prepend-icon="mdi-delete-outline" @click="abrirExclusao">
          Dar baixa
        </v-btn>
      </template>
      <v-btn
        v-if="podeExcluir"
        color="error"
        variant="text"
        prepend-icon="mdi-delete-forever-outline"
        @click="abrirExclusaoPermanente"
      >
        Excluir
      </v-btn>
    </div>

    <v-alert v-if="sucessoBaixa" type="success" variant="tonal" class="mb-4">
      {{ sucessoBaixa }}
    </v-alert>

    <v-alert v-if="baixado" type="warning" variant="tonal" icon="mdi-archive-outline" class="mb-4">
      Este equipamento foi baixado<template v-if="ativo.deleted_at"> em {{ fmtData(ativo.deleted_at) }}</template>.
    </v-alert>

    <v-card class="pa-6 mb-4">
      <h2 class="text-title-large font-weight-bold ma-0 mb-4">Dados do equipamento</h2>
      <dl class="dados">
        <div v-for="d in dados" :key="d.rotulo">
          <dt class="text-body-small text-medium-emphasis">{{ d.rotulo }}</dt>
          <dd class="text-body-large ma-0">{{ d.valor }}</dd>
        </div>
        <div class="dados__full">
          <dt class="text-body-small text-medium-emphasis">Observações</dt>
          <dd class="text-body-large ma-0">{{ ativo.notes ?? '—' }}</dd>
        </div>
      </dl>
    </v-card>

    <v-card class="pa-6 mb-4">
      <h2 class="text-title-large font-weight-bold ma-0 mb-1">Manutenções</h2>
      <p class="text-body-medium text-medium-emphasis ma-0">Histórico de intervenções (Dia 9).</p>
    </v-card>

    <v-card class="pa-6">
      <h2 class="text-title-large font-weight-bold ma-0 mb-1">Chamados</h2>
      <p class="text-body-medium text-medium-emphasis ma-0">Ordens de serviço deste equipamento (Dia 9).</p>
    </v-card>

    <v-dialog v-model="dialogExclusao" max-width="460" :persistent="excluindo">
      <v-card class="pa-6">
        <h2 class="text-title-large font-weight-bold ma-0 mb-2">Dar baixa no equipamento?</h2>
        <p class="text-body-medium ma-0 mb-4">
          <strong>{{ ativo.code }}</strong> ({{ ativo.manufacturer }} {{ ativo.model }})
          será marcado como baixado e permanecerá no histórico.
        </p>
        <v-alert v-if="erroExclusao" type="error" variant="tonal" density="compact" class="mb-4">
          {{ erroExclusao }}
        </v-alert>
        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" :disabled="excluindo" @click="dialogExclusao = false">Cancelar</v-btn>
          <v-btn color="error" :loading="excluindo" @click="confirmarExclusao">
            Confirmar baixa
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="dialogExcluirPermanente"
      max-width="460"
      :persistent="excluindoPermanentemente"
    >
      <v-card class="pa-6">
        <h2 class="text-title-large font-weight-bold ma-0 mb-2">
          Excluir equipamento permanentemente?
        </h2>
        <p class="text-body-medium ma-0 mb-4">
          <strong>{{ ativo.code }}</strong> ({{ ativo.manufacturer }} {{ ativo.model }}) será removido
          do inventário. Esta ação não pode ser desfeita.
        </p>
        <v-alert
          v-if="erroExclusaoPermanente"
          type="error"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          {{ erroExclusaoPermanente }}
        </v-alert>
        <div class="d-flex justify-end ga-2">
          <v-btn
            variant="text"
            :disabled="excluindoPermanentemente"
            @click="dialogExcluirPermanente = false"
          >
            Cancelar
          </v-btn>
          <v-btn color="error" :loading="excluindoPermanentemente" @click="confirmarExclusaoPermanente">
            Excluir permanentemente
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </template>
</template>

<style scoped>
.dados {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 24px;
  margin: 0;
}

.dados__full {
  grid-column: 1 / -1;
}

dt {
  margin-bottom: 2px;
}

@media (max-width: 600px) {
  .dados {
    grid-template-columns: 1fr;
  }
}
</style>