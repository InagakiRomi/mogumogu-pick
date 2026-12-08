import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserRole } from '@/types/authType'

export const useAuthStore = defineStore('auth', () => {
  /** Access Token */
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))

  /** Access UserId */
  const accessUserId = ref<number | null>(Number(localStorage.getItem('accessUserId')) || null)

  /** Access GroupId */
  const accessGroupId = ref<number | null>(Number(localStorage.getItem('accessGroupId')) || null)

  /** Access Role */
  const accessRole = ref<UserRole | null>(localStorage.getItem('accessRole') as UserRole | null)

  /** 是否已登入 */
  const isLoggedIn = computed(() => !!accessToken.value)

  /** 設定Token */
  function setToken(token: string) {
    accessToken.value = token
    localStorage.setItem('accessToken', token)
  }

  /** 設定UserId */
  function setUserId(userId: number) {
    accessUserId.value = userId
    localStorage.setItem('accessUserId', String(userId))
  }

  /** 設定GroupId */
  function setGroupId(groupId: number) {
    accessGroupId.value = groupId
    localStorage.setItem('accessGroupId', String(groupId))
  }

  /** 設定Role */
  function setRole(role: UserRole) {
    accessRole.value = role
    localStorage.setItem('accessRole', role)
  }

  /** 清除登入狀態 */
  function clearSession() {
    accessToken.value = null
    accessUserId.value = null
    accessGroupId.value = null
    accessRole.value = null

    localStorage.removeItem('accessToken')
    localStorage.removeItem('accessUserId')
    localStorage.removeItem('accessGroupId')
    localStorage.removeItem('accessRole')
  }

  return {
    accessToken,
    accessUserId,
    accessGroupId,
    accessRole,
    isLoggedIn,
    setToken,
    setUserId,
    setGroupId,
    setRole,
    clearSession,
  }
})
