import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
    },
    {
      path: '/usuarios',
      name: 'usuarios',
      component: () => import('@/views/UsuariosView.vue'),
    },
    {
      path: '/relatorios/trabalhos',
      name: 'relatorios-trabalhos',
      component: () => import('@/views/relatorios/TrabalhosView.vue'),
    },
    {
      path: '/relatorios/estoque',
      name: 'relatorios-estoque',
      component: () => import('@/views/relatorios/EstoqueView.vue'),
    },
    {
      path: '/configuracoes',
      name: 'configuracoes',
      component: () => import('@/views/ConfiguracoesView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      // qualquer rota que não existe
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
})

export default router