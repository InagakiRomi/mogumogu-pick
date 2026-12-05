<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import axios from 'axios'

import AppButton from '@/components/common/AppButton.vue'
import AppInput from '@/components/common/AppInput.vue'
import MessageDialog from '@/components/common/MessageDialog.vue'
import { authApi } from '@/api/authApi'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()

const router = useRouter()

const email = ref('')
const password = ref('')
const submitting = ref(false)

// 錯誤視窗
const errorVisible = ref(false)
const errorMessage = ref('')

/** 顯示錯誤訊息 */
function showError(message: string) {
  errorMessage.value = message
  errorVisible.value = true
}

/** 使用者登入 */
async function handleLogin() {
  if (submitting.value) return

  submitting.value = true
  const currentRoute = router.currentRoute.value

  try {
    // 呼叫登入 API
    const response = await authApi.login({
      email: email.value,
      password: password.value,
    })

    // 儲存 Access Token
    authStore.setToken(response.token)

    // 儲存 Access GroupId
    authStore.setGroupId(response.groupId)

    // 登入成功後跳轉頁面
    await router.push({ name: 'restaurant-random' })
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (router.currentRoute.value !== currentRoute) return

    if (axios.isAxiosError(error)) {
      // 已由Axios全域處理的錯誤
      if (
        error.code === 'ERR_NETWORK' ||
        error.code === 'ECONNABORTED' ||
        (error.response?.status ?? 0) >= 500
      ) {
        return
      }

      // 帳號或密碼錯誤
      if (error.response?.status === 401) {
        showError('帳號或密碼錯誤')
        return
      }
    }

    showError('登入失敗，請稍後再試')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="px-6 py-12">
    <div class="login-card p-8 md:p-12 shadow-sm rounded-2xl max-w-lg mx-auto flex flex-col gap-8">
      <div class="flex flex-col items-center gap-4">
        <Icon icon="lucide:circle-user-round" class="login-icon" />

        <div class="flex flex-col items-center gap-2">
          <div class="login-title">會員登入</div>

          <div class="register-text">
            <span>還沒有帳號？</span>
            <RouterLink :to="{ name: 'register' }" class="register-link"> 立即註冊 </RouterLink>
          </div>
        </div>
      </div>

      <form class="flex flex-col gap-8" @submit.prevent="handleLogin">
        <div class="flex flex-col gap-6">
          <AppInput id="email1" v-model="email" type="email" label="電子郵件" required />

          <AppInput id="password1" v-model="password" type="password" label="密碼" required />
        </div>

        <AppButton
          type="submit"
          label="登入"
          icon="pi pi-user"
          :loading="submitting"
          :disabled="submitting"
        />
      </form>
    </div>

    <MessageDialog
      v-model:visible="errorVisible"
      type="error"
      title="登入失敗"
      :message="errorMessage"
    />
  </div>
</template>

<style scoped>
.login-card {
  background-color: var(--light-beige-color);
}

.login-icon {
  width: 64px;
  height: 64px;
  color: var(--deep-pink-color);
}

.login-title {
  color: var(--deep-brown-color);
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
}

.register-text {
  font-size: var(--font-size-subtitle);
}

.register-link {
  color: var(--deep-pink-color);
}
</style>
