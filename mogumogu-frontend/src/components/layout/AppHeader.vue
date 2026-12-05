<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import 'primeflex/primeflex.css'
import 'primeicons/primeicons.css'

const router = useRouter()
const authStore = useAuthStore()

/** 登出 */
function logout() {
  authStore.clearSession()
  router.replace({ name: 'login' })
}
</script>

<template>
  <div
    class="header-bg px-6 shadow-2 flex justify-content-between relative lg:static"
    style="min-height: 60px"
  >
    <img
      src="@/assets/images/logo.png"
      alt="Logo"
      class="header-logo mr-0 lg:mr-6 align-self-center"
    />

    <!-- 手機版選單按鈕 -->
    <a
      v-if="authStore.isLoggedIn"
      v-ripple
      class="header-link cursor-pointer block lg:hidden align-self-center mt-1 p-ripple"
      v-styleclass="{
        selector: '@next',
        enterClass: 'hidden',
        leaveToClass: 'hidden',
        hideOnOutsideClick: true,
      }"
    >
      <i class="pi pi-bars text-4xl"></i>
    </a>

    <!-- 登入後才顯示功能入口及登出按鈕 -->
    <div
      v-if="authStore.isLoggedIn"
      class="grow justify-content-between hidden lg:flex absolute lg:static w-full header-bg left-0 top-100 z-1 shadow-2 lg:shadow-none"
    >
      <ul class="list-none p-0 m-0 flex select-none flex-column lg:flex-row">
        <li>
          <RouterLink
            :to="{ name: 'restaurant-random' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon icon="lucide:dices" class="mr-2" width="20" />
            <span>抽選餐廳</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink
            :to="{ name: 'restaurant-list' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon icon="lucide:utensils" class="mr-2" width="20" />
            <span>餐廳清單</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink
            :to="{ name: 'group' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon icon="lucide:users-round" class="mr-2" width="20" />
            <span>群組管理</span>
          </RouterLink>
        </li>
      </ul>

      <ul
        class="list-none p-0 m-0 flex select-none flex-column lg:flex-row border-top-1 surface-border lg:border-top-none"
      >
        <li>
          <a
            v-ripple
            @click="logout"
            class="header-link flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon icon="lucide:log-out" class="mr-2" width="20" />
            <span>登出</span>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.header-logo {
  height: 40px;
  width: auto;
}

.header-bg {
  background-color: var(--light-beige-color);
}

.header-link {
  color: var(--text-secondary-color);
}

.header-link:hover {
  border-color: var(--deep-pink-hover-color) !important;
}
</style>
