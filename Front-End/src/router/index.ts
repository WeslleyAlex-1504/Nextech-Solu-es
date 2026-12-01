import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/ativos' },
    {
      path: '/login',
      name: 'login',
      meta: { title: 'Entrar', public: true, guestOnly: true, hideShell: true },
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/cadastro',
      name: 'cadastro',
      meta: { title: 'Cadastro', public: true, guestOnly: true, hideShell: true },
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
      path: '/usuarios',
      name: 'usuarios',
      meta: { title: 'Usuários', roles: ['admin'] },
      component: () => import('@/views/UsuariosView.vue'),
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      meta: { title: 'Dashboard', public: true },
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

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (to.meta.public) {
    return to.meta.guestOnly && auth.isAuthenticated ? { name: 'ativos' } : true
  }

  if (!auth.isAuthenticated) {
    return {
      name: 'login',
      query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined,
    }
  }

  if (!auth.user) {
    try {
      await auth.fetchMe()
    } catch {
      auth.clearSession()
      return { name: 'login' }
    }
  }

  if (to.meta.roles && !auth.hasRole(...to.meta.roles)) {
    return { name: 'forbidden' }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Inventário de TI` : 'Inventário de TI'
})

export default router
