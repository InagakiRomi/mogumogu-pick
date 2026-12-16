import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
  }
}

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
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
      path: '/restaurants/:restaurantId',
      name: 'restaurant-detail',
      component: () => import('@/views/RestaurantDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/restaurant-random',
      name: 'restaurant-random',
      component: () => import('@/views/RestaurantRandomView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/map',
      name: 'map',
      component: () => import('@/views/MapView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/restaurant-selection',
      name: 'restaurant-selection',
      component: () => import('@/views/RestaurantSelectionView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/group',
      name: 'group',
      component: () => import('@/views/GroupView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/no-group',
      name: 'no-group',
      component: () => import('@/views/NoGroupView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'restaurant-random' },
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  // 判斷目標頁面是否需要登入
  const requiresAuth = to.meta.requiresAuth

  // 判斷使用者是否已登入
  const isLoggedIn = auth.isLoggedIn

  // 判斷使用者是否已群組
  const hasGroup = auth.accessGroupId !== null

  // 尚未登入
  if (!isLoggedIn) {
    return requiresAuth ? { name: 'login' } : true
  }

  // 已登入但尚未加入群組
  if (!hasGroup) {
    return to.name === 'no-group' ? true : { name: 'no-group' }
  }

  // 已加入群組，不可進入登入、註冊及未加入群組頁面
  if (requiresAuth === false || to.name === 'no-group') {
    return { name: 'restaurant-random' }
  }

  // 允許進入目標頁面
  return true
})

export default router
