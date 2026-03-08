import { createRouter, createWebHistory } from 'vue-router'
import { authStore } from 'auth_app/auth-store'

const routes = [
  {
    path: '/auth',
    component: () => import('auth_app/auth-app'),
  },
  {
    path: '/dashboard',
    component: () => import('dashboard/dashboard-app'),
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    component: () => import('profile/profile-app'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !authStore.user) {
    return '/auth'
  }
})

export default router
