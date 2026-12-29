import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/index.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/screen', name: 'screen', component: () => import('@/views/big-screen/index.vue') },
    { path: '/twin', name: 'twin', component: () => import('@/views/twin/index.vue') },
    { path: '/admin', name: 'admin', component: () => import('@/views/project/index.vue'), props: { kind: 'admin' } },
    { path: '/ai-chat', name: 'ai-chat', component: () => import('@/views/project/index.vue'), props: { kind: 'chat' } },
    { path: '/shop', name: 'shop', component: () => import('@/views/project/index.vue'), props: { kind: 'shop' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

export default router;
