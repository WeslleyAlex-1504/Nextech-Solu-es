import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import { registerHttpHandlers } from '@/services'
import { useAuthStore } from '@/stores/auth'

const app = createApp(App)
const pinia = createPinia()

// a ordem importa: o guard do router usa a store, então o pinia vem antes
app.use(pinia)
app.use(router)
app.use(vuetify)

const auth = useAuthStore(pinia)

registerHttpHandlers({
  onUnauthorized: () => {
    auth.clearSession()
    if (router.currentRoute.value.name !== 'login') {
      void router.replace({ name: 'login' })
    }
  },
  // TODO (Fase 2): trocar console por snackbar global
  onForbidden: (e) => console.warn('[403]', e.message),
  onServerError: (error, context) =>
    console.error('[API] Falha na requisição', {
      ...context,
      status: error.status,
      message: error.message,
      errors: error.errors,
    }),
})

async function inicializar(): Promise<void> {
  await router.isReady()
  app.mount('#app')
}

void inicializar()
