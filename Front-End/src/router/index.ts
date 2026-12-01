import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/ativos' },
    {
      path: '/Cadastro',
      name: 'cadastro',
      meta: { title: 'Cadastro', public: true },
      component: () => import('@/views/RegisterView.vue')
    },
    {
      path: '/login',
      name: 'login',
      meta: { title: 'Entrar', public: true },
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/ativos',
      name: 'ativos',
      meta: { title: 'Ativos' },
      component: () => import('@/views/AtivosListView.vue'),
    },
    {
      // precisa vir antes de /ativos/:id
      path: '/ativos/novo',
      name: 'ativo-novo',
      meta: { title: 'Novo ativo', roles: ['admin', 'tecnico'] },
      component: () => import('@/views/AtivoFormView.vue'),
    },
    {
      path: '/ativos/:id(\\d+)',
      name: 'ativo-detalhe',
      meta: { title: 'Detalhes do ativo' },
      component: () => import('@/views/AtivoDetailView.vue'),
    },
    {
      path: '/ativos/:id(\\d+)/editar',
      name: 'ativo-editar',
      meta: { title: 'Editar ativo', roles: ['admin', 'tecnico'] },
      component: () => import('@/views/AtivoFormView.vue'),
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

// ---------- guard global ----------
router.beforeEach(async (to) => {
  const auth = useAuthStore()

  // rota pública (login): se já está logado, não faz sentido ficar nela
  if (to.meta.public) {
    return to.name === 'login' && auth.isAuthenticated ? { path: '/' } : true
  }

  // sem token -> login (guardando para onde ele queria ir)
  if (!auth.isAuthenticated) {
    return {
      name: 'login',
      query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined,
    }
  }

  // token salvo mas usuário ainda não carregado (após F5)
  if (!auth.user) {
    try {
      await auth.fetchMe()
    } catch {
      auth.clearSession()
      return { name: 'login' }
    }
  }

  // permissão por perfil
  if (to.meta.roles && !auth.hasRole(...to.meta.roles)) {
    return { name: 'forbidden' }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Inventário de TI` : 'Inventário de TI'
})

export default router
