<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { healthApi } from '@/api/healthApi'
import { setErrorHandler } from '@/api/axios'

import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppLoading from '@/components/common/AppLoading.vue'

const backendReady = ref(false)
const errorVisible = ref(false)
const errorMessage = ref('')

let retryTimer: number | undefined
let checking = false
let disposed = false

// 顯示錯誤視窗
const showErrorDialog = (message: string) => {
  errorMessage.value = message
  errorVisible.value = true
}

// 檢查後端健康狀態，失敗時自動重試
async function checkBackend(message?: string) {
  if (checking || disposed) return
  checking = true

  try {
    const response = await healthApi.checkHealth()
    if (disposed) return

    if (response.data.status !== 'UP') {
      throw new Error('後端服務尚未就緒')
    }

    backendReady.value = true

    // 後端正常時，保留原本的錯誤提示
    if (message) showErrorDialog(message)
  } catch {
    if (disposed) return

    backendReady.value = false
    errorVisible.value = false
    retryTimer = window.setTimeout(() => void checkBackend(), 5000)
  } finally {
    checking = false
  }
}

// 使用網站期間發生全域錯誤時，重新確認後端狀態
setErrorHandler((message) => {
  if (backendReady.value) void checkBackend(message)
})

// 進入網站時喚醒後端
onMounted(() => void checkBackend())

onUnmounted(() => {
  disposed = true
  window.clearTimeout(retryTimer)
  setErrorHandler(() => {})
})
</script>

<template>
  <div v-if="!backendReady" class="backend-loading">
    <AppLoading
      :active="true"
      title="正在啟動後端，請稍候..."
      description="首次啟動約需 3～5 分鐘，完成後將自動進入網站，請勿重新整理頁面。"
    />
  </div>

  <div v-else class="app-layout">
    <AppHeader />

    <main class="app-content">
      <RouterView />
    </main>

    <AppFooter />
  </div>

  <AppDialog v-model:visible="errorVisible" type="error" :message="errorMessage" />
</template>

<style scoped>
.backend-loading {
  position: relative;
  min-height: 100dvh;
}

.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.app-content {
  flex: 1;
}
</style>
