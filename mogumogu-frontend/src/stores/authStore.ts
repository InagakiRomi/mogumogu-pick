import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  /** Access Token */
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))

  /** Access GroupId */
  const accessGroupId = ref<number | null>(Number(localStorage.getItem('accessGroupId')) || null)

  /** 是否已登入 */
  const isLoggedIn = computed(() => !!accessToken.value)

  /** 設定Token */
  function setToken(token: string) {
    accessToken.value = token
    localStorage.setItem('accessToken', token)
  }

  /** 設定GroupId */
  function setGroupId(groupId: number) {
    accessGroupId.value = groupId
    localStorage.setItem('accessGroupId', String(groupId))
  }

  /** 清除登入狀態 */
  function clearSession() {
    accessToken.value = null
    accessGroupId.value = null

    localStorage.removeItem('accessToken')
    localStorage.removeItem('accessGroupId')
  }

  return {
    accessToken,
    accessGroupId,
    isLoggedIn,
    setToken,
    setGroupId,
    clearSession,
  }
})
