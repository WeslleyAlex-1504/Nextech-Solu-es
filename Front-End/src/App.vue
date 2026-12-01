<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SidebarMenu from '@/components/layout/SidebarMenu.vue'
import { menuItems } from '@/config/menuItems'

const route = useRoute()
const router = useRouter()
const menuAberto = ref(false)

// esconde barra e menu nas telas de acesso
const mostrarMenu = computed(() => !['login', 'cadastro'].includes(route.name as string))

// título da barra vem do meta.title da rota
const titulo = computed(() => (route.meta.title as string) ?? 'Meu Sistema')

function sair() {
  menuAberto.value = false
  router.push('/login')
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
        <v-app-bar-title class="font-weight-medium">{{ titulo }}</v-app-bar-title>
      </v-app-bar>

      <SidebarMenu
        v-model="menuAberto"
        :items="menuItems"
        :show-button="false"
        title="João Silva"
        subtitle="joao@email.com"
      >
        <template #footer>
          <v-btn block variant="tonal" prepend-icon="mdi-logout" @click="sair">Sair</v-btn>
        </template>
      </SidebarMenu>
    </template>

    <v-main :class="mostrarMenu ? 'bg-background' : 'pa-0'">
      <router-view v-if="!mostrarMenu" />
      <v-container v-else class="py-6" style="max-width: 1200px">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<style scoped>
.menu-btn {
  border: 2px solid rgba(var(--v-theme-on-primary), 0.6);
  box-shadow: 0 0 0 1px rgba(var(--v-theme-primary), 0.4);
}
</style>