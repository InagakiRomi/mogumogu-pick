<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import AppButton from '@/components/common/AppButton.vue'

const router = useRouter()
const authStore = useAuthStore()

/** 登出 */
function logout() {
  authStore.clearSession()
  router.replace({ name: 'login' })
}
</script>

<template>
  <div class="no-group flex flex-column align-items-center justify-content-center">
    <Icon icon="lucide:users-round" width="56" />

    <h2 class="mt-3 mb-2">尚未加入群組</h2>
    <p class="mt-0 mb-4">請先加入群組，即可開始使用相關功能。</p>

    <div class="flex gap-3">
      <AppButton variant="beige" label="登出" icon="pi pi-sign-out" @click="logout" />
      <AppButton variant="brown" label="建立群組" icon="pi pi-plus" />
    </div>
  </div>
</template>

<style scoped>
.no-group {
  min-height: calc(100dvh - 60px);
  padding: 24px;
  text-align: center;
  color: var(--text-secondary-color);
}
</style>
