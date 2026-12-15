<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import AppButton from '@/components/common/AppButton.vue'
import { isAxiosError } from 'axios'
import AppDialog from '@/components/common/AppDialog.vue'
import AppFormDialog from '@/components/common/AppFormDialog.vue'
import { isGlobalError } from '@/composables/useErrorDialog'
import { groupApi } from '@/api/groupApi'

const router = useRouter()
const { logout } = useAuth()

const MAX_GROUP_NAME_LENGTH = 32
const visible = ref(false)
const createForm = ref({ groupName: '' })
const createFields = [
  {
    key: 'groupName' as const,
    id: 'group-name',
    type: 'input' as const,
    label: '群組名稱',
    placeholder: '請輸入群組名稱',
    maxlength: MAX_GROUP_NAME_LENGTH,
    showCount: true,
    requiredMessage: '請輸入群組名稱',
  },
]
const loading = ref(false)
const errorMessage = ref('')
const successVisible = ref(false)

/** 開啟建立群組視窗 */
function openCreateGroupDialog() {
  createForm.value.groupName = ''
  errorMessage.value = ''
  visible.value = true
}

/** 建立群組 */
async function handleCreateGroup() {
  if (loading.value || successVisible.value) return

  const name = createForm.value.groupName.trim()
  errorMessage.value = ''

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
      v-model="createForm"
      v-model:error-message="errorMessage"
      title="建立群組"
      submit-label="建立群組"
      :fields="createFields"
      :loading="loading"
      @submit="handleCreateGroup"
    />

    <AppDialog
      v-model:visible="successVisible"
      type="success"
      message="群組建立成功，請重新登入"
      :closable="false"
      @submit="logout"
    />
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
