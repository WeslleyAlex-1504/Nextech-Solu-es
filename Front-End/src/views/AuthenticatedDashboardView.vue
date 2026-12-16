<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ApiError, assetService, maintenanceService, ticketService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import { TICKET_STATUS } from '@/types'

const auth = useAuthStore()
const canManageMaintenance = computed(() => auth.hasRole('admin', 'tecnico'))
const firstName = computed(() => auth.user?.name.trim().split(/\s+/)[0] ?? 'por aqui')

const summary = reactive({
  assetCount: null as number | null,
  maintenanceAssetCount: null as number | null,
  openTicketCount: null as number | null,
  maintenanceCount: null as number | null,
})
function isOpenTicketStatus(status: (typeof TICKET_STATUS)[number]): boolean {
  return status !== 'encerrado' && status !== 'fechado'
}

const loading = ref(true)
const loadingCoreSummary = ref(true)
const loadingMaintenanceSummary = ref(false)
const error = ref('')

const shortcutItems = computed(() => [
  {
    title: 'Equipamentos',
    description: 'Consulte e localize ativos do inventário.',
    icon: 'mdi-laptop',
    to: '/ativos',
  },
  {
    title: 'Chamados',
    description: 'Acompanhe solicitações e ordens de serviço.',
    icon: 'mdi-ticket-outline',
    to: '/chamados',
  },
  ...(canManageMaintenance.value
    ? [
        {
          title: 'Manutenções',
          description: 'Acesse o histórico de intervenções.',
          icon: 'mdi-wrench-outline',
          to: '/manutencoes',
        },
      ]
    : []),
  ...(auth.hasRole('admin')
    ? [
        {
          title: 'Usuários',
          description: 'Gerencie contas e perfis de acesso.',
          icon: 'mdi-account-group-outline',
          to: '/usuarios',
        },
      ]
    : []),
])

const summaryItems = computed(() => [
  {
    title: 'Ativos cadastrados',
    value: summary.assetCount,
    loading: loadingCoreSummary.value,
    detail:
      summary.maintenanceAssetCount === null
        ? 'Equipamentos no inventário'
        : `${summary.maintenanceAssetCount} em manutenção`,
    icon: 'mdi-laptop',
    to: '/ativos',
  },
  {
    title: 'Chamados em aberto',
    value: summary.openTicketCount,
    loading: loadingCoreSummary.value,
    detail: 'Solicitações que precisam de acompanhamento',
    icon: 'mdi-ticket-outline',
    to: '/chamados',
  },
  ...(canManageMaintenance.value
    ? [
        {
          title: 'Manutenções registradas',
          value: summary.maintenanceCount,
          loading: loadingMaintenanceSummary.value,
          detail: 'Intervenções no histórico',
          icon: 'mdi-wrench-outline',
          to: '/manutencoes',
        },
      ]
    : []),
])

async function loadSummary(): Promise<void> {
  loading.value = true
  loadingCoreSummary.value = true
  loadingMaintenanceSummary.value = false
  error.value = ''

  const tasks = [
    (async () => {
      try {
        const response = await assetService.list({ per_page: 1000 })
        summary.assetCount = response.meta.total
        summary.maintenanceAssetCount = response.data.filter(
          (asset) => asset.status === 'em_manutencao',
        ).length
      } catch (cause) {
        error.value = cause instanceof ApiError ? cause.message : 'Erro ao carregar os ativos.'
      }
    })(),
    (async () => {
      try {
        const response = await ticketService.list()
        summary.openTicketCount = response.data.filter((ticket) =>
          isOpenTicketStatus(ticket.status),
        ).length
      } catch (cause) {
        error.value =
          error.value ||
          (cause instanceof ApiError ? cause.message : 'Erro ao carregar os chamados.')
      }
    })(),
  ]

  await Promise.all(tasks)
  loadingCoreSummary.value = false

  if (canManageMaintenance.value) {
    loadingMaintenanceSummary.value = true
    try {
      summary.maintenanceCount = (await maintenanceService.list()).length
    } catch (cause) {
      error.value =
        error.value || (cause instanceof ApiError ? cause.message : 'Erro ao carregar as manutenções.')
    } finally {
      loadingMaintenanceSummary.value = false
    }
  }

  loading.value = false
}

onMounted(() => {
  void loadSummary()
})
</script>

<template>
  <section class="dashboard">
    <v-card class="welcome-card pa-6 mb-6" color="primary">
      <div>
        <p class="text-overline mb-2">PAINEL DE CONTROLE</p>
        <h1 class="text-headline-small font-weight-bold mb-2">Olá, {{ firstName }}!</h1>
        <p class="text-body-medium mb-0">
          Aqui está um resumo do ambiente de tecnologia da sua equipe.
        </p>
      </div>
      <v-icon class="welcome-card__icon" icon="mdi-view-dashboard-outline" size="56" />
    </v-card>

    <div class="section-heading">
      <div>
        <h2 class="text-title-large font-weight-bold mb-1">Visão geral</h2>
        <p class="text-body-medium text-medium-emphasis mb-0">
          Indicadores atualizados com os dados do sistema.
        </p>
      </div>
      <v-btn
        variant="text"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="loadSummary"
      >
        Atualizar
      </v-btn>
    </div>

    <v-alert v-if="error" type="warning" variant="tonal" class="mb-4">
      {{ error }}
    </v-alert>

    <div class="summary-grid mb-8">
      <v-card
        v-for="item in summaryItems"
        :key="item.title"
        :to="item.to"
        class="summary-card pa-5"
      >
        <LoadingSkeleton
          v-if="item.loading"
          type="article"
          :label="`Carregando resumo: ${item.title}`"
        />
        <template v-else>
          <div class="summary-card__top">
            <span class="summary-card__icon">
              <v-icon :icon="item.icon" size="22" />
            </span>
            <v-icon icon="mdi-arrow-top-right" size="18" color="secondary" />
          </div>
          <p class="text-body-medium text-medium-emphasis mb-1">{{ item.title }}</p>
          <strong class="text-headline-medium">{{ item.value ?? '—' }}</strong>
          <p class="text-body-small text-medium-emphasis mb-0">{{ item.detail }}</p>
        </template>
      </v-card>
    </div>

    <div class="section-heading mb-4">
      <div>
        <h2 class="text-title-large font-weight-bold mb-1">Acesso rápido</h2>
        <p class="text-body-medium text-medium-emphasis mb-0">
          Vá direto para as áreas que você mais utiliza.
        </p>
      </div>
    </div>

    <div class="shortcut-grid">
      <v-card
        v-for="item in shortcutItems"
        :key="item.title"
        :to="item.to"
        class="shortcut-card pa-5"
      >
        <span class="summary-card__icon">
          <v-icon :icon="item.icon" size="22" />
        </span>
        <div>
          <h3 class="text-title-medium font-weight-bold mb-1">{{ item.title }}</h3>
          <p class="text-body-small text-medium-emphasis mb-0">{{ item.description }}</p>
        </div>
        <v-icon class="shortcut-card__arrow" icon="mdi-arrow-right" color="secondary" />
      </v-card>
    </div>
  </section>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.welcome-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 160px;
}

.welcome-card__icon {
  margin-inline: 24px;
  opacity: 0.28;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.summary-card {
  min-height: 176px;
}

.summary-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.summary-card__icon {
  display: inline-grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 12px;
  background: color-mix(in srgb, rgb(var(--v-theme-primary)) 9%, transparent);
  color: rgb(var(--v-theme-primary));
}

.summary-card strong {
  display: block;
  margin-bottom: 4px;
}

.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.shortcut-card {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 112px;
}

.shortcut-card > div {
  flex: 1;
}

.shortcut-card__arrow {
  flex: 0 0 auto;
}

@media (max-width: 600px) {
  .welcome-card {
    min-height: 140px;
  }

  .welcome-card__icon {
    display: none;
  }

  .section-heading {
    align-items: flex-start;
  }
}
</style>
