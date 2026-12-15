<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import AuthenticatedDashboardView from '@/views/AuthenticatedDashboardView.vue'
import LandingView from '@/views/LandingView.vue'

const auth = useAuthStore()
</script>

<template>
  <AuthenticatedDashboardView v-if="auth.isAuthenticated" />
  <LandingView v-else />
</template>
