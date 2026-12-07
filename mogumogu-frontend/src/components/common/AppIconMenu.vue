<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import Menu from 'primevue/menu'
import 'primeicons/primeicons.css'
import type { MenuItem } from 'primevue/menuitem'
import AppButton from './AppButton.vue'

// 元件參數
withDefaults(
  defineProps<{
    items: MenuItem[]
    icon?: string
  }>(),
  { icon: 'lucide:settings' },
)

// 選單元件實例
const menu = ref<InstanceType<typeof Menu> | null>(null)

// 選單開啟狀態
const isOpen = ref(false)

// 切換選單
function toggleMenu(event: MouseEvent) {
  menu.value?.toggle(event)
}
</script>

<template>
  <div class="icon-menu" :class="{ 'is-open': isOpen }">
    <AppButton type="button" class="icon-menu-button" aria-label="操作選單" @click="toggleMenu">
      <Icon :icon="icon" width="28" height="28" />
    </AppButton>

    <Menu
      ref="menu"
      :model="items"
      popup
      append-to="self"
      class="icon-menu-popup"
      @show="isOpen = true"
      @hide="isOpen = false"
    />
  </div>
</template>

<style scoped>
.icon-menu {
  position: relative;
  flex: 0 0 auto;
  align-self: flex-start;
}

.icon-menu .icon-menu-button {
  width: 48px;
  height: 48px;
  padding: 0;
  border: none;
  background: var(--deep-beige-color);
  color: var(--deep-brown-color);
  cursor: pointer;
}

.icon-menu.is-open .icon-menu-button,
.icon-menu .icon-menu-button:not(:disabled):hover,
.icon-menu .icon-menu-button:not(:disabled):active {
  background: var(--deep-beige-hover-color);
  color: var(--brown-color);
}

/* PrimeVue Menu：沿用原本的米色及咖啡色系 */
.icon-menu :deep(.icon-menu-popup) {
  --p-menu-background: var(--light-beige-color);
  --p-menu-border-color: transparent;
  --p-menu-border-radius: 12px;
  --p-menu-color: var(--deep-brown-color);
  --p-menu-item-color: var(--deep-brown-color);
  --p-menu-item-focus-color: var(--deep-brown-color);
  --p-menu-item-focus-background: var(--deep-beige-color);
  --p-menu-item-border-radius: 6px;
  --p-menu-item-padding: 12px 16px;
  --p-menu-list-padding: 10px;
  --p-menu-overlay-shadow: 0 6px 18px rgba(91, 58, 37, 0.15);
  --p-menu-item-gap: 10px;
  --p-menu-item-icon-color: var(--deep-brown-color);
  --p-menu-item-icon-focus-color: var(--deep-brown-color);
  /* 固定以圖示按鈕所在容器為基準，避免 PrimeVue 的座標造成跑版 */
  position: absolute !important;
  top: calc(100% + 8px) !important;
  right: 0 !important;
  bottom: auto !important;
  left: auto !important;
  box-sizing: border-box;
  min-width: min(240px, calc(100vw - 24px)) !important;
  width: max-content;
  max-width: calc(100vw - 24px);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.5;
}

/* 明確設定選單內距和每個選項高度，避免被全域樣式壓縮 */
.icon-menu :deep(.icon-menu-popup .p-menu-list) {
  margin: 0;
  padding: 10px;
  gap: 4px;
  max-height: min(60vh, 420px);
  overflow-y: auto;
  box-sizing: border-box;
}

.icon-menu :deep(.icon-menu-popup .p-menu-item-link) {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 12px 16px;
  gap: 10px;
  box-sizing: border-box;
  line-height: 1.5;
}

.icon-menu :deep(.icon-menu-popup .p-menu-item-icon) {
  font-size: 20px;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

/* 選單分隔線：避免被全域 reset 或主題樣式隱藏 */
.icon-menu :deep(.icon-menu-popup .p-menu-separator) {
  display: block;
  height: 0;
  min-height: 0;
  padding: 0;
  margin: 6px 8px;
  border: 0;
  border-top: 1px solid #cdbba5;
  flex-shrink: 0;
}
</style>
