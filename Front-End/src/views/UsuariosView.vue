<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ApiError, userService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import { ROLE_LABEL, ROLE_OPTIONS } from '@/types'
import type { Role, User } from '@/types'

const auth = useAuthStore()
const usuarios = ref<User[]>([])
const busca = ref('')
const carregando = ref(false)
const salvando = ref(false)
const acaoId = ref<number | null>(null)
const erro = ref('')
const sucesso = ref('')
const dialogFormulario = ref(false)
const dialogConfirmacao = ref(false)
const usuarioEditando = ref<User | null>(null)
const usuarioAlvo = ref<User | null>(null)
const tipoAcao = ref<'toggle' | 'delete'>('toggle')
const errosCampo = ref<Record<string, string>>({})

const formulario = reactive({
  name: '',
  email: '',
  role: 'consulta' as Role,
  password: '',
})

const headers = [
  { title: 'Nome', key: 'name' },
  { title: 'E-mail', key: 'email' },
  { title: 'Perfil', key: 'role' },
  { title: 'Situação', key: 'active' },
  { title: 'Ações', key: 'actions', sortable: false, align: 'end' as const },
]

const usuariosFiltrados = computed(() => {
  const termo = busca.value.trim().toLocaleLowerCase()
  if (!termo) return usuarios.value
  return usuarios.value.filter((usuario) =>
    `${usuario.name} ${usuario.email} ${ROLE_LABEL[usuario.role]}`
      .toLocaleLowerCase()
      .includes(termo),
  )
})

function mensagemErro(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback
}

async function carregarUsuarios(): Promise<void> {
  carregando.value = true
  erro.value = ''
  try {
    usuarios.value = await userService.list()
  } catch (error) {
    erro.value = mensagemErro(error, 'Não foi possível carregar os usuários.')
  } finally {
    carregando.value = false
  }
}

function limparFormulario(): void {
  formulario.name = ''
  formulario.email = ''
  formulario.role = 'consulta'
  formulario.password = ''
  errosCampo.value = {}
}

function abrirCriacao(): void {
  usuarioEditando.value = null
  limparFormulario()
  erro.value = ''
  dialogFormulario.value = true
}

function abrirEdicao(usuario: User): void {
  usuarioEditando.value = usuario
  formulario.name = usuario.name
  formulario.email = usuario.email
  formulario.role = usuario.role
  formulario.password = ''
  errosCampo.value = {}
  erro.value = ''
  dialogFormulario.value = true
}

function validarFormulario(): boolean {
  const errors: Record<string, string> = {}
  if (!formulario.name.trim()) errors.name = 'Informe o nome.'
  if (!formulario.email.trim()) errors.email = 'Informe o e-mail.'
  if (!usuarioEditando.value && !formulario.password) errors.password = 'Informe a senha.'
  errosCampo.value = errors
  return Object.keys(errors).length === 0
}

async function salvarUsuario(): Promise<void> {
  erro.value = ''
  sucesso.value = ''
  if (!validarFormulario()) return

  salvando.value = true
  try {
    const payload = {
      name: formulario.name.trim(),
      email: formulario.email.trim(),
      role: formulario.role,
    }

    if (usuarioEditando.value) {
      const atualizado = await userService.update(usuarioEditando.value.id, payload)
      usuarios.value = usuarios.value.map((usuario) =>
        usuario.id === atualizado.id ? atualizado : usuario,
      )
      sucesso.value = 'Usuário atualizado.'
    } else {
      const criado = await userService.create({
        ...payload,
        active: true,
        password: formulario.password,
      })
      usuarios.value = [...usuarios.value, criado]
      sucesso.value = 'Usuário criado.'
    }

    dialogFormulario.value = false
  } catch (error) {
    if (error instanceof ApiError && error.isValidation) {
      errosCampo.value = Object.fromEntries(
        Object.entries(error.errors).map(([field, messages]) => [field, messages[0] ?? '']),
      )
      erro.value = 'Revise os campos destacados.'
    } else {
      erro.value = mensagemErro(error, 'Não foi possível salvar o usuário.')
    }
  } finally {
    salvando.value = false
  }
}

function pedirAlteracaoStatus(usuario: User): void {
  usuarioAlvo.value = usuario
  tipoAcao.value = 'toggle'
  dialogConfirmacao.value = true
}

function pedirExclusaoPermanente(usuario: User): void {
  usuarioAlvo.value = usuario
  tipoAcao.value = 'delete'
  dialogConfirmacao.value = true
}

async function confirmarAcao(): Promise<void> {
  const usuario = usuarioAlvo.value
  if (!usuario) return

  acaoId.value = usuario.id
  erro.value = ''
  sucesso.value = ''
  try {
    if (tipoAcao.value === 'toggle') {
      const atualizado = await userService.toggleActive(usuario.id)
      usuarios.value = usuarios.value.map((item) => (item.id === atualizado.id ? atualizado : item))
      sucesso.value = atualizado.active ? 'Usuário reativado.' : 'Usuário desativado.'
    } else {
      await userService.deletePermanently(usuario.id)
      usuarios.value = usuarios.value.filter((item) => item.id !== usuario.id)
      sucesso.value = 'Usuário excluído permanentemente.'
    }
    dialogConfirmacao.value = false
    usuarioAlvo.value = null
  } catch (error) {
    erro.value = mensagemErro(error, 'Não foi possível concluir a ação.')
  } finally {
    acaoId.value = null
  }
}

function podeGerenciar(usuario: User): boolean {
  return usuario.id !== auth.user?.id
}

onMounted(carregarUsuarios)
</script>

<template>
  <div class="d-flex flex-wrap align-center ga-3 mb-4">
    <div>
      <h1 class="text-headline-small font-weight-bold ma-0">Usuários</h1>
      <p class="text-body-medium text-medium-emphasis ma-0">
        Gerencie contas e perfis de acesso.
      </p>
    </div>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-account-plus-outline" @click="abrirCriacao">
      Novo usuário
    </v-btn>
  </div>

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>
  <v-alert v-if="sucesso" type="success" variant="tonal" class="mb-4">{{ sucesso }}</v-alert>

  <v-card>
    <div class="pa-4">
      <v-text-field
        v-model="busca"
        label="Buscar por nome, e-mail ou perfil"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
      />
    </div>

    <LoadingSkeleton
      v-if="carregando"
      class="pa-4"
      type="table"
      label="Carregando usuários..."
    />

    <v-data-table v-else :headers="headers" :items="usuariosFiltrados" item-value="id">
      <template #item.role="{ item }">{{ ROLE_LABEL[item.role] }}</template>

      <template #item.active="{ item }">
        <v-chip :color="item.active ? 'success' : 'default'" size="small" variant="tonal">
          {{ item.active ? 'Ativo' : 'Inativo' }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-1">
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            aria-label="Editar usuário"
            @click.stop="abrirEdicao(item)"
          />
          <v-btn
            v-if="podeGerenciar(item)"
            :icon="item.active ? 'mdi-account-off-outline' : 'mdi-account-check-outline'"
            :title="item.active ? 'Desativar usuário' : 'Reativar usuário'"
            size="small"
            variant="text"
            :loading="acaoId === item.id && tipoAcao === 'toggle'"
            @click.stop="pedirAlteracaoStatus(item)"
          />
          <v-btn
            v-if="podeGerenciar(item)"
            icon="mdi-delete-outline"
            title="Excluir permanentemente"
            color="error"
            size="small"
            variant="text"
            :loading="acaoId === item.id && tipoAcao === 'delete'"
            @click.stop="pedirExclusaoPermanente(item)"
          />
        </div>
      </template>

      <template #no-data>
        <div class="py-8 text-center text-medium-emphasis">
          {{ busca ? 'Nenhum usuário corresponde à busca.' : 'Nenhum usuário cadastrado.' }}
        </div>
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="dialogFormulario" max-width="560" :persistent="salvando">
    <v-card class="pa-6">
      <h2 class="text-title-large font-weight-bold mb-4">
        {{ usuarioEditando ? 'Editar usuário' : 'Novo usuário' }}
      </h2>

      <v-form @submit.prevent="salvarUsuario">
        <v-text-field
          v-model="formulario.name"
          label="Nome"
          autocomplete="name"
          :error-messages="errosCampo.name"
          @update:model-value="errosCampo.name = ''"
        />
        <v-text-field
          v-model="formulario.email"
          label="E-mail"
          type="email"
          autocomplete="email"
          :error-messages="errosCampo.email"
          @update:model-value="errosCampo.email = ''"
        />
        <v-select
          v-model="formulario.role"
          :items="ROLE_OPTIONS"
          label="Perfil"
          :error-messages="errosCampo.role"
          @update:model-value="errosCampo.role = ''"
        />
        <v-text-field
          v-if="!usuarioEditando"
          v-model="formulario.password"
          label="Senha"
          type="password"
          autocomplete="new-password"
          hint="Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo."
          persistent-hint
          :error-messages="errosCampo.password"
          @update:model-value="errosCampo.password = ''"
        />

        <div class="d-flex justify-end ga-2 mt-6">
          <v-btn variant="text" :disabled="salvando" @click="dialogFormulario = false">
            Cancelar
          </v-btn>
          <v-btn color="primary" type="submit" :loading="salvando">
            {{ usuarioEditando ? 'Salvar alterações' : 'Criar usuário' }}
          </v-btn>
        </div>
      </v-form>
    </v-card>
  </v-dialog>

  <v-dialog v-model="dialogConfirmacao" max-width="460" :persistent="acaoId !== null">
    <v-card class="pa-6">
      <h2 class="text-title-large font-weight-bold mb-2">
        {{ tipoAcao === 'delete' ? 'Excluir usuário permanentemente?' : `${usuarioAlvo?.active ? 'Desativar' : 'Reativar'} usuário?` }}
      </h2>
      <p class="text-body-medium">
        <template v-if="tipoAcao === 'delete'">
          Esta ação não pode ser desfeita. A conta de <strong>{{ usuarioAlvo?.name }}</strong> será removida.
        </template>
        <template v-else>
          <strong>{{ usuarioAlvo?.name }}</strong>
          {{ usuarioAlvo?.active ? 'perderá acesso ao sistema.' : 'voltará a ter acesso ao sistema.' }}
        </template>
      </p>
      <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4">
        {{ erro }}
      </v-alert>
      <div class="d-flex justify-end ga-2">
        <v-btn variant="text" :disabled="acaoId !== null" @click="dialogConfirmacao = false">
          Cancelar
        </v-btn>
        <v-btn
          :color="tipoAcao === 'delete' ? 'error' : 'primary'"
          :loading="acaoId !== null"
          @click="confirmarAcao"
        >
          {{ tipoAcao === 'delete' ? 'Excluir permanentemente' : 'Confirmar' }}
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>
