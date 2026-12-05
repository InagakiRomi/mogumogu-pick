import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/restaurant-list',
      name: 'restaurant-list',
      component: () => import('@/views/RestaurantListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/restaurant-random',
      name: 'restaurant-random',
      component: () => import('@/views/RestaurantRandomView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/group',
      name: 'group',
      component: () => import('@/views/GroupView.vue'),
      meta: { requiresAuth: true },
    },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFound.vue') },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  // 判斷目標頁面是否需要登入
  const requiresAuth = to.meta.requiresAuth

  // 判斷使用者是否已登入
  const isLoggedIn = auth.isLoggedIn

  // 如果頁面需要登入，但使用者尚未登入
  if (requiresAuth && !isLoggedIn) {
    // 導向登入頁面，並記錄原本要前往的網址
    return {
      name: 'login',
    }
  }

  // 如果已經登入，回到登入註冊頁面會強制轉回首頁
  if (requiresAuth === false && isLoggedIn) {
    return {
      name: 'restaurant-random',
    }
  }

  // 允許進入目標頁面
  return true
})

export default router
