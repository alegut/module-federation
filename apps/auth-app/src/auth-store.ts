import { reactive } from 'vue'

export const authStore = reactive({
  user: null as null | { id: number; name: string },

  login() {
    this.user = {
      id: 1,
      name: 'Alex',
    }
  },

  logout() {
    this.user = null
  },
})
