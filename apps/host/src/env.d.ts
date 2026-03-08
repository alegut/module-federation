declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

declare module 'auth_app/auth-app' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}

declare module 'auth_app/auth-store' {
  export const authStore: {
    user: null | { id: number; name: string }
    login(): void
    logout(): void
  }
}

declare module 'dashboard/dashboard-app' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}

declare module 'profile/profile-app' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}

declare module 'dashboard/analytics-widget'
declare module 'dashboard/revenue-widget'
declare module 'dashboard/activity-widget'
