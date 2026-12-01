import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { title: 'Dashboard' },
    },
    {
      path: '/usuarios',
      name: 'usuarios',
      component: () => import('@/views/UsuariosView.vue'),
      meta: { title: 'Usuários' },
    },
    {
      path: '/relatorios/trabalhos',
      name: 'relatorios-trabalhos',
      component: () => import('@/views/relatorios/TrabalhosView.vue'),
      meta: { title: 'Relatório de Trabalhos' },
    },
    {
      path: '/relatorios/estoque',
      name: 'relatorios-estoque',
      component: () => import('@/views/relatorios/EstoqueView.vue'),
      meta: { title: 'Relatório de Estoque' },
    },
    {
      path: '/configuracoes',
      name: 'configuracoes',
      component: () => import('@/views/ConfiguracoesView.vue'),
      meta: { title: 'Configurações' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/cadastro',
      name: 'cadastro',
      component: () => import('@/views/CadastroView.vue'),
      meta: { title: 'Cadastro' },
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