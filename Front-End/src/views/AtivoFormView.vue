<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, assetService } from '@/services'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import {
  ASSET_CATEGORY_OPTIONS,
  ASSET_STATUS_OPTIONS,
  ASSET_TYPE_OPTIONS,
  emptyAssetPayload,
} from '@/types'
import type { Asset, AssetCategory, AssetPayload, AssetStatus, AssetType } from '@/types'

const route = useRoute()
const router = useRouter()

// /ativos/novo -> sem id (cadastro) | /ativos/:id/editar -> com id (edição)
const id = computed(() => (route.params.id ? Number(route.params.id) : null))
const editando = computed(() => id.value !== null)
const categoriaComputadores = computed(() => form.category === 'computadores')

// O formulário guarda texto (é o que os inputs entregam).
// A conversão para o payload da API (null, número) acontece só ao salvar.
interface FormState {
  code: string
  type: AssetType
  category: AssetCategory
  manufacturer: string
  model: string
  gpu: string
  motherboard: string
  vram: string
  processor: string
  ram_gb: string
  storage_info: string
  operating_system: string
  location: string
  responsible: string
  status: AssetStatus
  notes: string
}

const form = reactive<FormState>({
  code: '',
  type: emptyAssetPayload().type,
  category: emptyAssetPayload().category,
  manufacturer: '',
  model: '',
  gpu: '',
  motherboard: '',
  vram: '',
  processor: '',
  ram_gb: '',
  storage_info: '',
  operating_system: '',
  location: '',
  responsible: '',
  status: emptyAssetPayload().status,
  notes: '',
})

const erros = ref<Record<string, string>>({}) // erro por campo (validação local + 422 da API)
const erroGeral = ref('')
const carregando = ref(false) // buscando o ativo (modo edição)
const salvando = ref(false)
const naoEncontrado = ref(false)
const codigoOriginal = ref('')

watch(categoriaComputadores, (visivel) => {
  if (visivel) return

  form.gpu = ''
  form.motherboard = ''
  form.vram = ''
  form.processor = ''
  form.ram_gb = ''
  form.storage_info = ''
  form.operating_system = ''
})

function preencher(a: Asset) {
  form.code = a.code
  form.type = a.type
  form.category = a.category
  form.manufacturer = a.manufacturer
  form.model = a.model
  form.gpu = a.gpu ?? ''
  form.motherboard = a.motherboard ?? ''
  form.vram = a.vram ?? ''
  form.processor = a.processor ?? ''
  form.ram_gb = a.ram_gb === null ? '' : String(a.ram_gb)
  form.storage_info = a.storage_info ?? ''
  form.operating_system = a.operating_system ?? ''
  form.location = a.location ?? ''
  form.responsible = a.responsible ?? ''
  form.status = a.status
  form.notes = a.notes ?? ''
  codigoOriginal.value = a.code
}

function paraPayload(): AssetPayload {
  const texto = (v: string) => (v.trim() === '' ? null : v.trim())
  return {
    code: form.code.trim(),
    type: form.type,
    category: form.category,
    manufacturer: form.manufacturer.trim(),
    model: form.model.trim(),
    gpu: categoriaComputadores.value ? texto(form.gpu) : null,
    motherboard: categoriaComputadores.value ? texto(form.motherboard) : null,
    vram: categoriaComputadores.value ? texto(form.vram) : null,
    processor: categoriaComputadores.value ? texto(form.processor) : null,
    ram_gb:
      categoriaComputadores.value && form.ram_gb.trim() !== '' ? Number(form.ram_gb) : null,
    storage_info: categoriaComputadores.value ? texto(form.storage_info) : null,
    operating_system: categoriaComputadores.value ? texto(form.operating_system) : null,
    location: texto(form.location),
    responsible: texto(form.responsible),
    status: form.status,
    notes: texto(form.notes),
  }
}

// validação rápida no navegador (a API valida de novo e é quem manda)
function validarLocal(): boolean {
  const e: Record<string, string> = {}
  if (!form.code.trim()) e.code = 'Informe o código de patrimônio.'
  if (!form.manufacturer.trim()) e.manufacturer = 'Informe o fabricante.'
  if (!form.model.trim()) e.model = 'Informe o modelo.'
  const ram = form.ram_gb.trim()
  if (
    categoriaComputadores.value &&
    ram !== '' &&
    (!Number.isInteger(Number(ram)) || Number(ram) <= 0)
  ) {
    e.ram_gb = 'Use um número inteiro maior que zero.'
  }
  erros.value = e
  return Object.keys(e).length === 0
}

// ao digitar num campo, some o erro dele
function limpar(campo: string) {
  if (!erros.value[campo]) return
  const novo = { ...erros.value }
  delete novo[campo]
  erros.value = novo
}

async function salvar() {
  erroGeral.value = ''
  if (!validarLocal()) return

  salvando.value = true
  try {
    if (editando.value && !codigoOriginal.value) {
      erroGeral.value = 'Não foi possível carregar o equipamento para edição. Tente novamente.'
      return
    }

    const payload = paraPayload()
    const ativo =
      id.value !== null
        ? await assetService.update(codigoOriginal.value, payload)
        : await assetService.create(payload)
    await router.push({ name: 'ativo-detalhe', params: { id: ativo.id } })
  } catch (e) {
    if (e instanceof ApiError && e.isValidation) {
      // 422: cada mensagem vai para o campo que a API apontou
      erros.value = Object.fromEntries(
        Object.entries(e.errors).map(([campo, msgs]) => [campo, msgs[0] ?? '']),
      )
      // erro de um campo que não existe na tela não pode sumir em silêncio
      const nomes = Object.keys(form)
      const soltos = Object.entries(e.errors)
        .filter(([campo]) => !nomes.includes(campo))
        .map(([, msgs]) => msgs[0] ?? '')
      erroGeral.value = ['Revise os campos destacados.', ...soltos].join(' ')
    } else {
      erroGeral.value = e instanceof ApiError ? e.message : 'Não foi possível salvar. Tente novamente.'
    }
  } finally {
    salvando.value = false
  }
}

onMounted(async () => {
  if (id.value === null) return
  carregando.value = true
  try {
    preencher(await assetService.get(id.value))
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) naoEncontrado.value = true
    else erroGeral.value = e instanceof ApiError ? e.message : 'Erro ao carregar o equipamento.'
  } finally {
    carregando.value = false
  }
})
</script>

<template>
  <div class="mb-4">
    <h1 class="text-headline-small font-weight-bold ma-0">
      {{ editando ? 'Editar equipamento' : 'Novo equipamento' }}
    </h1>
    <p class="text-body-medium text-medium-emphasis ma-0">Campos com * são obrigatórios.</p>
  </div>

  <v-alert v-if="naoEncontrado" type="warning" variant="tonal">
    Equipamento não encontrado.
    <template #append>
      <v-btn variant="text" to="/ativos">Voltar à lista</v-btn>
    </template>
  </v-alert>

  <template v-else>
    <v-alert v-if="erroGeral" type="error" variant="tonal" class="mb-4">{{ erroGeral }}</v-alert>

    <v-card class="pa-6">
      <LoadingSkeleton
        v-if="carregando"
        type="article"
        label="Carregando dados do equipamento..."
      />

      <v-form v-else :disabled="salvando" @submit.prevent="salvar">
        <div class="form-grid">
          <v-text-field
            v-model="form.code"
            label="Código de patrimônio *"
            :error-messages="erros.code"
            autofocus
            @update:model-value="limpar('code')"
          />
          <v-select
            v-model="form.type"
            :items="ASSET_TYPE_OPTIONS"
            label="Tipo de equipamento *"
          />
          <v-select
            v-model="form.category"
            :items="ASSET_CATEGORY_OPTIONS"
            label="Categoria *"
          />
          <v-select
            v-model="form.status"
            :items="ASSET_STATUS_OPTIONS"
            label="Situação *"
            :error-messages="erros.status"
            @update:model-value="limpar('status')"
          />

          <v-text-field
            v-model="form.manufacturer"
            label="Fabricante *"
            :error-messages="erros.manufacturer"
            @update:model-value="limpar('manufacturer')"
          />
          <v-text-field
            v-model="form.model"
            label="Modelo *"
            :error-messages="erros.model"
            @update:model-value="limpar('model')"
          />

          <template v-if="categoriaComputadores">
            <v-text-field
              v-model="form.gpu"
              label="Placa de vídeo (GPU)"
              :error-messages="erros.gpu"
              @update:model-value="limpar('gpu')"
            />
            <v-text-field
              v-model="form.vram"
              label="VRAM"
              placeholder="Ex.: 8 GB"
              :error-messages="erros.vram"
              @update:model-value="limpar('vram')"
            />
            <v-text-field
              v-model="form.motherboard"
              label="Placa-mãe"
              :error-messages="erros.motherboard"
              @update:model-value="limpar('motherboard')"
            />
            <v-text-field
              v-model="form.processor"
              label="Processador"
              :error-messages="erros.processor"
              @update:model-value="limpar('processor')"
            />
            <v-text-field
              v-model="form.ram_gb"
              label="Memória RAM"
              type="number"
              min="1"
              suffix="GB"
              :error-messages="erros.ram_gb"
              @update:model-value="limpar('ram_gb')"
            />

            <v-text-field
              v-model="form.storage_info"
              label="Armazenamento"
              placeholder="Ex.: SSD 256 GB"
              :error-messages="erros.storage_info"
              @update:model-value="limpar('storage_info')"
            />
            <v-text-field
              v-model="form.operating_system"
              label="Sistema operacional"
              :error-messages="erros.operating_system"
              @update:model-value="limpar('operating_system')"
            />
          </template>

          <v-text-field
            v-model="form.location"
            label="Localização"
            :error-messages="erros.location"
            @update:model-value="limpar('location')"
          />
          <v-text-field
            v-model="form.responsible"
            label="Responsável"
            :error-messages="erros.responsible"
            @update:model-value="limpar('responsible')"
          />

          <v-textarea
            v-model="form.notes"
            class="form-grid__full"
            label="Observações"
            rows="3"
            auto-grow
            :error-messages="erros.notes"
            @update:model-value="limpar('notes')"
          />
        </div>

        <div class="d-flex justify-end ga-3 mt-2">
          <v-btn
            variant="text"
            :to="id !== null ? { name: 'ativo-detalhe', params: { id } } : { name: 'ativos' }"
          >
            Cancelar
          </v-btn>
          <v-btn type="submit" color="primary" size="large" :loading="salvando">
            {{ editando ? 'Salvar alterações' : 'Cadastrar equipamento' }}
          </v-btn>
        </div>
      </v-form>
    </v-card>
  </template>
</template>

<style scoped>
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;
}

.form-grid__full {
  grid-column: 1 / -1;
}

@media (max-width: 700px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>