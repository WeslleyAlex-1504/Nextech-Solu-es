<script setup lang="ts">
import { computed } from 'vue'
import type { MenuItem } from '@/config/menuItems'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    items: MenuItem[]
    title?: string
    subtitle?: string
    avatar?: string
    location?: 'left' | 'right'
    width?: number | string
    temporary?: boolean // true = abre por cima do conteúdo
    showButton?: boolean // false se você usar seu próprio botão
  }>(),
  {
    modelValue: false,
    title: '',
    subtitle: '',
    avatar: '',
    location: 'left',
    width: 280,
    temporary: true,
    showButton: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const open = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit('update:modelValue', val),
})

// iniciais para o avatar quando não há foto (ex.: "João Silva" -> "JS")
const iniciais = computed(() =>
  props.title
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join(''),
)

function handleClick(item: MenuItem) {
  if (typeof item.action === 'function') item.action()
  if (props.temporary) open.value = false
}
</script>

<template>
  <v-btn
    v-if="showButton"
    class="sidebar-toggle"
    icon="mdi-menu"
    color="primary"
    variant="flat"
    size="large"
    aria-label="Abrir menu"
    @click="open = !open"
  />

  <v-navigation-drawer
    v-model="open"
    class="sidebar"
    :temporary="temporary"
    :location="location"
    :width="width"
    elevation="3"
  >
    <!-- Cabeçalho -->
    <div v-if="title || subtitle" class="sidebar__header">
      <v-btn
        class="sidebar__close"
        icon="mdi-close"
        variant="text"
        size="small"
        color="background"
        aria-label="Fechar menu"
        @click="open = false"
      />

      <v-avatar size="56" color="background" class="sidebar__avatar">
        <v-img v-if="avatar" :src="avatar" :alt="title" cover />
        <span v-else class="text-title-large text-primary">{{ iniciais }}</span>
      </v-avatar>

      <div class="sidebar__user">
        <div class="sidebar__name">{{ title }}</div>
        <div v-if="subtitle" class="sidebar__email">{{ subtitle }}</div>
      </div>
    </div>

    <!-- Opções -->
    <v-list nav class="sidebar__list">
      <template v-for="item in items" :key="item.title">
        <!-- Item com submenu -->
        <v-list-group v-if="item.children?.length" :value="item.title">
          <template #activator="{ props: activatorProps }">
            <v-list-item
              v-bind="activatorProps"
              :prepend-icon="item.icon"
              :title="item.title"
              rounded="lg"
            />
          </template>

          <v-list-item
            v-for="child in item.children"
            :key="child.title"
            :prepend-icon="child.icon"
            :title="child.title"
            :to="child.to"
            color="primary"
            rounded="lg"
            @click="handleClick(child)"
          />
        </v-list-group>

        <!-- Item simples -->
        <v-list-item
          v-else
          :prepend-icon="item.icon"
          :title="item.title"
          :to="item.to"
          color="primary"
          rounded="lg"
          @click="handleClick(item)"
        />
      </template>
    </v-list>

    <!-- Rodapé -->
    <template v-if="$slots.footer" #append>
      <v-divider />
      <div class="pa-3">
        <slot name="footer" />
      </div>
    </template>
  </v-navigation-drawer>
</template>

<style scoped>
/* ---------- Botão flutuante (quando showButton = true) ---------- */
.sidebar-toggle {
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 1010;
  border: 2px solid color-mix(in srgb, rgb(var(--v-theme-on-primary)) 60%, transparent);
}

/* ---------- Cabeçalho ---------- */
.sidebar__header {
  position: relative;
  padding: 28px 20px 20px;
  color: rgb(var(--v-theme-on-primary));
  background: rgb(var(--v-theme-primary));
}

.sidebar__close {
  position: absolute;
  top: 8px;
  right: 8px;
}

.sidebar__avatar {
  border: 3px solid color-mix(in srgb, rgb(var(--v-theme-on-primary)) 35%, transparent);
  margin-bottom: 12px;
}

.sidebar__name {
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.3;
}

.sidebar__email {
  font-size: 0.8125rem;
  opacity: 0.85;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- Lista ---------- */
.sidebar__list {
  padding: 12px;
}

/* espaço entre itens */
.sidebar__list :deep(.v-list-item) {
  margin-bottom: 4px;
  min-height: 44px;
  transition: background-color 0.15s ease;
}

/* ícones mais discretos quando o item não está ativo */
.sidebar__list :deep(.v-list-item:not(.v-list-item--active) .v-list-item__prepend > .v-icon) {
  opacity: 0.7;
}

/* item ativo: fundo suave + barra lateral */
.sidebar__list :deep(.v-list-item--active) {
  position: relative;
  font-weight: 600;
  background-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 10%, transparent);
}

.sidebar__list :deep(.v-list-item--active)::after {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: rgb(var(--v-theme-primary));
}

/* remove o overlay padrão do Vuetify no ativo para não "dobrar" o fundo */
.sidebar__list :deep(.v-list-item--active > .v-list-item__overlay) {
  opacity: 0;
}

/* itens do submenu: recuo e linha guia */
.sidebar__list :deep(.v-list-group__items .v-list-item) {
  padding-inline-start: 28px !important;
}

/* ---------- Acessibilidade ---------- */
.sidebar__list :deep(.v-list-item:focus-visible) {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar__list :deep(.v-list-item) {
    transition: none;
  }
}
</style>
