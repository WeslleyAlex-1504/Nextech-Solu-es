import 'vue-router'
import type { Role } from '@/types'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título mostrado na barra superior. */
    title?: string
    /** Rota que não exige uma sessão autenticada. */
    public?: boolean
    /** Oculta a barra e o menu global, usado nas telas de acesso. */
    hideShell?: boolean
    /** Perfis permitidos para acessar a rota. */
    roles?: Role[]
  }
}
