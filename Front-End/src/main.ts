import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import { registerHttpHandlers } from '@/services'

const app = createApp(App)

// a ordem importa: o guard do router usa a store, então o pinia vem antes
app.use(createPinia())
app.use(router)
app.use(vuetify)

registerHttpHandlers({
  // TODO (Fase 2): trocar console por snackbar global
  onForbidden: (e) => console.warn('[403]', e.message),
  onServerError: (e) => console.error('[erro]', e.status, e.message),
})

app.mount('#app')
