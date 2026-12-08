import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const router = useRouter()
  const authStore = useAuthStore()

  /** 登出 */
  function logout() {
    authStore.clearSession()
    router.replace({ name: 'login' })
  }

  return { logout }
}
