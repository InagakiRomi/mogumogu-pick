<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import AppButton from '@/components/common/AppButton.vue'
import { isAxiosError } from 'axios'
import AppFormDialog from '@/components/common/AppFormDialog.vue'
import AppInput from '@/components/common/AppInput.vue'
import MessageDialog from '@/components/common/MessageDialog.vue'
import { isGlobalError } from '@/composables/useErrorDialog'
import { groupApi } from '@/api/groupApi'

const router = useRouter()
const { logout } = useAuth()

const MAX_GROUP_NAME_LENGTH = 32
const visible = ref(false)
const groupName = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successVisible = ref(false)

/** 開啟建立群組視窗 */
function openCreateGroupDialog() {
  groupName.value = ''
  errorMessage.value = ''
  visible.value = true
}

/** 建立群組 */
async function handleCreateGroup() {
  if (loading.value || successVisible.value) return

  const name = groupName.value.trim()
  errorMessage.value = ''

  if (!name) {
    errorMessage.value = '請輸入群組名稱'
    return
  }

  if (name.length > MAX_GROUP_NAME_LENGTH) {
    errorMessage.value = `群組名稱最多 ${MAX_GROUP_NAME_LENGTH} 個字`
    return
  }

  const currentRoute = router.currentRoute.value
  loading.value = true

  try {
    // 呼叫建立群組 API
    await groupApi.createMyGroup(name)

    if (router.currentRoute.value !== currentRoute) return
    visible.value = false

    successVisible.value = true
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (router.currentRoute.value !== currentRoute) return

    // 已由 Axios 全域處理的錯誤
    if (isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          errorMessage.value = '群組名稱格式不正確'
          return
        case 403:
          errorMessage.value = '沒有權限建立群組'
          return
        case 409:
          errorMessage.value = '使用者已經擁有群組'
          return
      }
    }

    errorMessage.value = '建立群組失敗，請稍後再試'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="no-group flex flex-column align-items-center justify-content-center">
    <Icon icon="lucide:users-round" width="56" />

    <h2 class="mt-3 mb-2">尚未加入群組</h2>
    <p class="mt-0 mb-4">請先加入群組，即可開始使用相關功能</p>

    <div class="flex gap-3">
      <AppButton variant="beige" label="登出" icon="pi pi-sign-out" @click="logout" />
      <AppButton
        variant="brown"
        label="建立群組"
        icon="pi pi-plus"
        @click="openCreateGroupDialog"
      />
    </div>

    <!-- 建立群組視窗 -->
    <AppFormDialog
      v-model:visible="visible"
      title="建立群組"
      submit-label="建立群組"
      :loading="loading"
      :error-message="errorMessage"
      @submit="handleCreateGroup"
    >
      <AppInput
        id="group-name"
        v-model="groupName"
        label="群組名稱"
        placeholder="請輸入群組名稱"
        :maxlength="MAX_GROUP_NAME_LENGTH"
        :disabled="loading"
        @update:model-value="errorMessage = ''"
      />
      <div class="group-name-count">{{ groupName.length }} / {{ MAX_GROUP_NAME_LENGTH }}</div>
    </AppFormDialog>

    <MessageDialog
      v-model:visible="successVisible"
      type="success"
      message="群組建立成功，請重新登入"
      @click="logout"
    />
  </div>
</template>

<style scoped>
/* 群組名稱字數提示 */
.group-name-count {
  text-align: right;
  color: var(--brown-color);
  font-size: var(--font-size-body);
}

.no-group {
  min-height: calc(100dvh - 60px);
  padding: 24px;
  text-align: center;
  color: var(--text-secondary-color);
}
</style>
