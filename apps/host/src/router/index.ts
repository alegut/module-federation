import { createRouter, createWebHistory } from 'vue-router'
import { authStore } from 'auth_app/auth-store'
import { loadRemoteComponent } from '../../module-federation/loadRemote'

const routes = [
  {
    path: '/auth',
    component: loadRemoteComponent(() => import('auth_app/auth-app')),
  },
  {
    path: '/dashboard',
    component: loadRemoteComponent(() => import('dashboard/dashboard-app')),
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    component: loadRemoteComponent(() => import('profile/profile-app')),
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
