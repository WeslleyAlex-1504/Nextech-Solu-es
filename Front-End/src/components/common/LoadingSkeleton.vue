<script setup lang="ts">
withDefaults(defineProps<{ type?: string; label?: string }>(), {
  type: 'table',
  label: 'Carregando dados...',
})
</script>

<template>
  <div class="loading-skeleton" role="status" aria-live="polite" aria-busy="true">
    <span class="sr-only">{{ label }}</span>
    <v-skeleton-loader :type="type" />
  </div>
</template>

<style scoped>
.loading-skeleton :deep(.v-skeleton-loader__bone) {
  background: #d1d3d0;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}
</style>
