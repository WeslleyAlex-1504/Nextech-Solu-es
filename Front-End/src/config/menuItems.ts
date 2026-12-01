export interface MenuItem {
  title: string
  icon?: string
  to?: string
  action?: () => void
  children?: MenuItem[]
}

export const menuItems: MenuItem[] = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard', to: '/' },
  { title: 'Usuários', icon: 'mdi-account-group', to: '/usuarios' },
  {
    title: 'Relatórios',
    icon: 'mdi-chart-bar',
    children: [
      { title: 'Trabalhos', icon: 'mdi-cash', to: '/relatorios/trabalhos' },
      { title: 'Estoque', icon: 'mdi-package-variant', to: '/relatorios/estoque' },
    ],
  },
  { title: 'Configurações', icon: 'mdi-cog', to: '/configuracoes' },
]