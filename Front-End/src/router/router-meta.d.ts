import 'vue-router'
import type { Role } from '@/types'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título mostrado na barra superior. */
    title?: string
    /** Rota aberta (sem login). Todas as outras exigem autenticação. */
    public?: boolean
    /** Não redireciona usuários autenticados para a área interna. */
    guestOnly?: boolean
    /** Oculta a barra e o menu global, usado nas telas de acesso. */
    hideShell?: boolean
    /** Perfis que podem acessar. Sem isso, qualquer usuário logado entra. */
    roles?: Role[]
  }
}
