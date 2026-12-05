<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import axios from 'axios'

import AppButton from '@/components/common/AppButton.vue'
import AppInput from '@/components/common/AppInput.vue'
import AppSelect from '@/components/common/AppSelect.vue'
import MessageDialog from '@/components/common/MessageDialog.vue'
import { authApi } from '@/api/authApi'
import type { UserRole } from '@/types/authType'

const router = useRouter()

const role = ref<UserRole | ''>('')
const username = ref('')
const email = ref('')
const password = ref('')
const submitting = ref(false)

// 使用者角色選項
const roleOptions: { label: string; value: UserRole }[] = [
  { label: '群組管理員', value: 'GROUP_ADMIN' },
  { label: '一般使用者', value: 'USER' },
]

// 錯誤視窗
const errorVisible = ref(false)
const errorMessage = ref('')

/** 顯示錯誤訊息 */
function showError(message: string) {
  errorMessage.value = message
  errorVisible.value = true
}

/** 使用者註冊 */
async function handleRegister() {
  if (submitting.value) return

  if (!role.value) {
    showError('請選擇使用者角色')
    return
  }

  submitting.value = true
  const currentRoute = router.currentRoute.value

  try {
    // 呼叫註冊 API
    await authApi.register({
      role: role.value,
      username: username.value,
      email: email.value,
      password: password.value,
    })

    // 註冊成功後跳轉登入頁面
    await router.push({ name: 'login' })
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (router.currentRoute.value !== currentRoute) return

    if (axios.isAxiosError(error)) {
      // 已由 Axios 全域處理的錯誤
      if (
        error.code === 'ERR_NETWORK' ||
        error.code === 'ECONNABORTED' ||
        (error.response?.status ?? 0) >= 500
      ) {
        return
      }

      // 電子郵件已被註冊
      if (error.response?.status === 409) {
        showError('此電子郵件已被註冊')
        return
      }
    }

    showError('註冊失敗，請稍後再試')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="px-6 py-12">
    <div
      class="register-card p-8 md:p-12 shadow-sm rounded-2xl max-w-lg mx-auto flex flex-col gap-8"
    >
      <div class="flex flex-col items-center gap-4">
        <Icon icon="lucide:user-round-plus" class="register-icon" />

        <div class="flex flex-col items-center gap-2">
          <div class="register-title">會員註冊</div>

          <div class="login-text">
            <span>已經有帳號？</span>
            <RouterLink :to="{ name: 'login' }" class="login-link"> 立即登入 </RouterLink>
          </div>
        </div>
      </div>

      <form class="flex flex-col gap-8" @submit.prevent="handleRegister">
        <div class="flex flex-col gap-6">
          <AppSelect id="role1" v-model="role" label="使用者角色" :options="roleOptions" required />

          <AppInput
            id="username1"
            v-model="username"
            type="text"
            label="使用者名稱"
            autocomplete="off"
            required
          />

          <AppInput
            id="email1"
            v-model="email"
            type="email"
            label="電子郵件"
            autocomplete="off"
            required
          />

          <AppInput
            id="password1"
            v-model="password"
            type="password"
            label="密碼"
            autocomplete="new-password"
            required
          />
        </div>

        <AppButton
          type="submit"
          label="註冊"
          icon="pi pi-user-plus"
          :loading="submitting"
          :disabled="submitting"
        />
      </form>
    </div>

    <MessageDialog
      v-model:visible="errorVisible"
      type="error"
      title="註冊失敗"
      :message="errorMessage"
    />
  </div>
</template>

<style scoped>
.register-card {
  background-color: var(--light-beige-color);
}

.register-icon {
  width: 64px;
  height: 64px;
  color: var(--deep-pink-color);
}

.register-title {
  color: var(--deep-brown-color);
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
}

.login-text {
  font-size: var(--font-size-subtitle);
}

.login-link {
  color: var(--deep-pink-color);
}
</style>
