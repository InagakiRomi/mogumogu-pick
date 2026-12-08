<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { healthApi } from '@/api/healthApi'
import { setErrorHandler } from '@/api/axios'

import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import MessageDialog from '@/components/common/MessageDialog.vue'

const errorVisible = ref(false)
const errorMessage = ref('')

// 顯示錯誤視窗
const showErrorDialog = (message: string) => {
  errorMessage.value = message
  errorVisible.value = true
}

// 註冊全域錯誤處理
setErrorHandler(showErrorDialog)

// 進入網站時喚醒後端
onMounted(async () => {
  try {
    await healthApi.checkHealth()
    console.log('後端服務已就緒')
  } catch (error) {
    console.error('後端服務連線失敗', error)
  }
})
</script>

<template>
  <div class="app-layout">
    <AppHeader />

    <main class="app-content">
      <RouterView />
    </main>

    <AppFooter />
  </div>

  <MessageDialog v-model:visible="errorVisible" type="error" :message="errorMessage" />
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.app-content {
  flex: 1;
}
</style>
