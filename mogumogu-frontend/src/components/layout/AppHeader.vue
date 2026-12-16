<script setup lang="ts">
import { Icon } from '@iconify/vue'
import Menubar from 'primevue/menubar'
import type { MenuItem } from 'primevue/menuitem'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useAuth } from '@/composables/useAuth'
import 'primeflex/primeflex.css'

const router = useRouter()
const authStore = useAuthStore()
const { logout } = useAuth()

// 共用 Iconify 圖示
const icons = {
  random: 'mdi:dice-multiple',
  map: 'mdi:map-marker',
  list: 'fa7-solid:bowl-food',
  history: 'fa7-solid:clock-rotate-left',
  group: 'mdi:account-group',
  logout: 'mdi:logout',
}

// 手機版選單
const mobileItems: MenuItem[] = [
  {
    label: '抽選餐廳',
    icon: icons.random,
    command: () => router.push({ name: 'restaurant-random' }),
  },
  {
    label: '餐廳地圖',
    icon: icons.map,
    command: () => router.push({ name: 'map' }),
  },
  {
    label: '餐廳清單',
    icon: icons.list,
    command: () => router.push({ name: 'restaurant-list' }),
  },
  {
    label: '選擇歷史',
    icon: icons.history,
    command: () => router.push({ name: 'restaurant-selection' }),
  },
  {
    label: '我的群組',
    icon: icons.group,
    command: () => router.push({ name: 'group' }),
  },
  { separator: true },
  {
    label: '登出',
    icon: icons.logout,
    command: logout,
  },
]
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

    <!-- 手機版選單 -->
    <Menubar
      v-if="authStore.isLoggedIn && authStore.accessGroupId !== null"
      :model="mobileItems"
      breakpoint="992px"
      class="header-menu lg:hidden align-self-center"
    >
      <template #item="{ item, props }">
        <a v-ripple v-bind="props.action" class="header-link flex align-items-center">
          <Icon v-if="item.icon" :icon="item.icon" class="header-icon mr-2" />
          <span>{{ item.label }}</span>
        </a>
      </template>
    </Menubar>

    <!-- 已登入且已加入群組才顯示功能入口及登出按鈕 -->
    <div
      v-if="authStore.isLoggedIn && authStore.accessGroupId !== null"
      class="grow justify-content-between hidden lg:flex absolute lg:static w-full header-bg left-0 top-100 z-1 shadow-2 lg:shadow-none"
    >
      <ul class="list-none p-0 m-0 flex select-none flex-column lg:flex-row">
        <li>
          <RouterLink
            :to="{ name: 'restaurant-random' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon :icon="icons.random" class="header-icon mr-2" />
            <span>抽選餐廳</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink
            :to="{ name: 'map' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon :icon="icons.map" class="header-icon mr-2" />
            <span>餐廳地圖</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink
            :to="{ name: 'restaurant-list' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon :icon="icons.list" class="header-icon mr-2" />
            <span>餐廳清單</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink
            :to="{ name: 'restaurant-selection' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon :icon="icons.history" class="header-icon mr-2" />
            <span>選擇歷史</span>
          </RouterLink>
        </li>

        <li>
          <RouterLink
            :to="{ name: 'group' }"
            v-ripple
            class="flex px-6 p-3 h-full lg:px-3 lg:py-2 align-items-center header-link border-left-2 lg:border-bottom-2 lg:border-left-none border-transparent font-medium cursor-pointer transition-colors transition-duration-150 p-ripple"
          >
            <Icon :icon="icons.group" class="header-icon mr-2" />
            <span>我的群組</span>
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
            <Icon :icon="icons.logout" class="header-icon mr-2" />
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
  color: var(--deep-brown-color);
}

.header-icon {
  width: 1.2rem;
  height: 1.2rem;
  flex-shrink: 0;
}

.header-link:hover {
  border-color: var(--deep-pink-hover-color) !important;
}

/* 手機版 */
@media (max-width: 992px) {
  .header-menu {
    justify-content: flex-end;
    position: static;
    background: transparent;
    border: none;
    padding: 0;
    color: var(--deep-brown-color);
  }

  /* 手機版文字、Icon、漢堡選單按鈕顏色 */
  .header-menu :deep(.p-menubar-item-link),
  .header-menu :deep(.header-link),
  .header-menu :deep(.header-link span),
  .header-menu :deep(.header-icon),
  .header-menu :deep(.p-menubar-button),
  .header-menu :deep(.p-menubar-button:hover),
  .header-menu :deep(.p-menubar-button:focus-visible),
  .header-menu :deep(.p-menubar-button svg) {
    color: var(--deep-brown-color) !important;
  }

  /* 手機版下拉選單 */
  .header-menu :deep(.p-menubar-root-list) {
    width: 100%;
    top: 100%;
    left: 0;
    background-color: var(--light-beige-color);
    border: none;
    border-radius: 0 0 8px 8px;
    z-index: 10;
  }

  /* 手機版選單項目 */
  .header-menu :deep(.p-menubar-item-link) {
    padding: 16px 24px;
    border-left: 2px solid transparent;
  }

  .header-menu :deep(.p-menubar-item-link:hover) {
    border-left-color: var(--brown-color);
    background-color: var(--deep-beige-color);
  }

  /* 漢堡選單按鈕 */
  .header-menu :deep(.p-menubar-button) {
    width: 40px;
    height: 40px;
  }

  .header-menu :deep(.p-menubar-button svg) {
    width: 24px;
    height: 24px;
  }

  /* 漢堡選單 Hover 背景 */
  .header-menu :deep(.p-menubar-button:hover),
  .header-menu :deep(.p-menubar-button:focus-visible) {
    background-color: var(--deep-beige-color) !important;
  }

  /* 手機版選單 Hover、選取時的背景 */
  .header-menu :deep(.p-menubar-item-content:hover),
  .header-menu :deep(.p-menubar-item.p-focus > .p-menubar-item-content),
  .header-menu :deep(.p-menubar-item-active > .p-menubar-item-content) {
    background-color: var(--deep-beige-color) !important;
  }
}
</style>
