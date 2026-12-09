<script setup lang="ts">
import { ASSET_STATUS_LABEL } from '@/types'
import type { AssetStatus } from '@/types'

defineProps<{ status: AssetStatus }>()

const COR: Record<AssetStatus, string> = {
  em_uso: 'success',
  disponivel: 'info',
  em_manutencao: 'warning',
  emprestado: 'primary',
  reservado: 'secondary',
  baixado: 'secondary',
  danificado: 'error',
}
</script>

<template>
  <v-chip :color="COR[status]" variant="tonal" size="small" label class="font-weight-medium">
    {{ ASSET_STATUS_LABEL[status] }}
  </v-chip>
</template>
