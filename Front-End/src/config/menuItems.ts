import type { Role } from '@/types'

export interface MenuItem {
  title: string
  icon?: string
  to?: string
  action?: () => void
  children?: MenuItem[]
  /** Perfis que enxergam o item. Sem isso, todos enxergam. */
  roles?: Role[]
}

export const menuItems: MenuItem[] = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard-outline', to: '/dashboard' },
  { title: 'Ativos', icon: 'mdi-laptop', to: '/ativos' },
  { title: 'Chamados', icon: 'mdi-ticket-outline', to: '/chamados' },
  { title: 'Usuários', icon: 'mdi-account-group', to: '/usuarios', roles: ['admin'] },
]

/** Remove do menu o que o perfil atual não pode acessar. */
export function filterMenuByRole(items: MenuItem[], role: Role | null): MenuItem[] {
  return items
    .filter((item) => !item.roles || (role !== null && item.roles.includes(role)))
    .map((item) =>
      item.children ? { ...item, children: filterMenuByRole(item.children, role) } : item,
    )
}
