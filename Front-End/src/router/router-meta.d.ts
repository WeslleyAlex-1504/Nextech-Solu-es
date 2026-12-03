import 'vue-router'
import type { Role } from '@/types'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título mostrado na barra superior. */
    title?: string
    /** Rota aberta para futura aplicação do guard de autenticação. */
    public?: boolean
    /** Oculta a barra e o menu global, usado nas telas de acesso. */
    hideShell?: boolean
    /** Perfis permitidos quando a autorização por perfil estiver ativa. */
    roles?: Role[]
  }
}
