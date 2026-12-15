<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SidebarMenu from '@/components/layout/SidebarMenu.vue'
import { filterMenuByRole, menuItems } from '@/config/menuItems'
import { useAuthStore } from '@/stores/auth'
import { ROLE_LABEL } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const menuAberto = ref(false)

// telas de acesso ocultam o menu; páginas públicas podem manter o layout interno
const mostrarMenu = computed(
  () => !route.meta.hideShell || (auth.isAuthenticated && route.name === 'inicio'),
)
const titulo = computed(() => route.meta.title ?? 'Inventário de TI')
const itensMenu = computed(() => filterMenuByRole(menuItems, auth.role))

async function sair() {
  menuAberto.value = false
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <v-app>
    <template v-if="mostrarMenu">
      <v-app-bar flat border color="surface">
        <v-btn
          class="ml-3 menu-btn"
          icon="mdi-menu"
          color="primary"
          variant="flat"
          aria-label="Abrir menu"
          @click="menuAberto = !menuAberto"
        />
        <v-app-bar-title class="font-weight-bold">{{ titulo }}</v-app-bar-title>

        <v-btn
          to="/home"
          color="primary"
          variant="tonal"
          prepend-icon="mdi-home-outline"
          aria-label="Ir para o Início"
          class="mr-2"
        >
          <span class="d-none d-sm-inline">Início</span>
        </v-btn>
        <v-btn
          v-if="auth.isAuthenticated"
          color="error"
          variant="tonal"
          prepend-icon="mdi-logout"
          aria-label="Sair da conta"
          class="mr-3"
          @click="sair"
        >
          <span class="d-none d-sm-inline">Sair</span>
        </v-btn>

        <v-chip
          v-if="auth.user"
          class="mr-4 d-none d-md-flex"
          variant="tonal"
          prepend-icon="mdi-account-circle-outline"
        >
          {{ auth.user.name }} · {{ ROLE_LABEL[auth.user.role] }}
        </v-chip>
      </v-app-bar>

      <SidebarMenu
        v-model="menuAberto"
        :items="itensMenu"
        :show-button="false"
        :title="auth.user?.name"
        :subtitle="auth.user?.email"
      />
    </template>

    <v-main :class="mostrarMenu ? 'bg-background' : 'pa-0'">
      <v-container v-if="mostrarMenu" class="py-6" style="max-width: 1200px">
        <router-view />
      </v-container>
      <router-view v-else />
    </v-main>
  </v-app>
</template>

<style scoped>
.menu-btn {
  border: 2px solid color-mix(in srgb, rgb(var(--v-theme-on-primary)) 60%, transparent);
}
</style>
