import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      meta: { title: 'Nextech', public: true, hideShell: true },
      component: () => import('@/views/LandingView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      meta: { title: 'Entrar', public: true, hideShell: true },
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/cadastro',
      name: 'cadastro',
      meta: { title: 'Cadastro', public: true, hideShell: true },
      component: () => import('@/views/CadastroView.vue'),
    },
    {
      path: '/ativos',
      name: 'ativos',
      meta: { title: 'Ativos' },
      component: () => import('@/views/AtivosListView.vue'),
    },
    {
      path: '/ativos/novo',
      name: 'ativo-novo',
      meta: { title: 'Novo ativo', roles: ['admin', 'tecnico'] },
      component: () => import('@/views/AtivoFormView.vue'),
    },
    {
      path: '/ativos/:id(\\d+)/editar',
      name: 'ativo-editar',
      meta: { title: 'Editar ativo', roles: ['admin', 'tecnico'] },
      component: () => import('@/views/AtivoFormView.vue'),
    },
    {
      path: '/ativos/:id(\\d+)',
      name: 'ativo-detalhe',
      meta: { title: 'Detalhes do ativo' },
      component: () => import('@/views/AtivoDetailView.vue'),
    },
    {
      path: '/chamados',
      name: 'chamados',
      meta: { title: 'Chamados' },
      component: () => import('@/views/ChamadosView.vue'),
    },
    {
      path: '/manutencoes',
      name: 'manutencoes',
      meta: { title: 'Manutenções', roles: ['admin', 'tecnico'] },
      component: () => import('@/views/ManutencoesView.vue'),
    },
    {
      path: '/usuarios',
      name: 'usuarios',
      meta: { title: 'Usuários', roles: ['admin'] },
      component: () => import('@/views/UsuariosView.vue'),
    },
    {
      path: '/home',
      name: 'inicio',
      meta: { title: 'Início', public: true, hideShell: true },
      component: () => import('@/views/DashboardView.vue'),
    },
    {
      path: '/configuracoes',
      name: 'configuracoes',
      meta: { title: 'Configurações' },
      component: () => import('@/views/ConfiguracoesView.vue'),
    },
    {
      path: '/403',
      name: 'forbidden',
      meta: { title: 'Acesso negado' },
      component: () => import('@/views/ForbiddenView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      meta: { title: 'Página não encontrada' },
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (auth.isAuthenticated && !auth.user) {
    auth.clearSession()
  }

  if (!to.meta.public && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'inicio' }
  }

  if (to.meta.roles && !auth.hasRole(...to.meta.roles)) {
    return { name: 'forbidden' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Inventário de TI` : 'Inventário de TI'
})

export default router
