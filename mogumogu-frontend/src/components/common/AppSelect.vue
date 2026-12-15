<script setup lang="ts" generic="T extends string | number">
import Select from 'primevue/select'

defineOptions({
  inheritAttrs: false,
})

interface Props {
  id: string
  label: string
  layout?: 'vertical' | 'horizontal'
  options: {
    label: string
    value: T
  }[]
}

// 接收Props並設定預設值
const { id, label, layout = 'vertical', options } = defineProps<Props>()

// 控制選擇的項目
const model = defineModel<T | ''>({ required: true })
</script>

<template>
  <div class="app-select" :class="{ 'app-select-horizontal': layout === 'horizontal' }">
    <span :id="`${id}-label`">{{ label }}</span>

    <div class="select-container">
      <Select
        v-model="model"
        :inputId="id"
        :aria-labelledby="`${id}-label`"
        :options="options"
        option-label="label"
        option-value="value"
        placeholder="請選擇"
        scroll-height="min(250px, 40dvh)"
        append-to="body"
        overlay-class="app-select-overlay"
        v-bind="$attrs"
        fluid
      />
    </div>
  </div>
</template>

<style scoped>
.app-select {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.app-select,
:global(.app-select-overlay) {
  /* 下拉欄位 */
  --p-select-background: var(--light-beige-color);
  --p-select-color: var(--deep-brown-color);
  --p-select-placeholder-color: var(--brown-color);
  --p-select-hover-border-color: var(--brown-color);
  --p-select-focus-border-color: var(--brown-color);
  --p-select-disabled-background: var(--deep-beige-color);
  --p-select-disabled-color: var(--brown-color);

  /* 下拉箭頭 */
  --p-select-dropdown-color: var(--deep-brown-color);

  /* 下拉選單 */
  --p-select-overlay-background: var(--light-beige-color);
  --p-select-overlay-border-color: var(--deep-beige-hover-color);
  --p-select-overlay-border-radius: 6px;
  --p-select-overlay-color: var(--deep-brown-color);
  --p-select-overlay-shadow: 0 6px 18px color-mix(in srgb, var(--deep-brown-color) 15%, transparent);
  --p-select-list-padding: 4px;
  --p-select-list-gap: 2px;
  --p-select-option-border-radius: 4px;
  --p-select-empty-message-padding: 24px 10px;
  --p-select-empty-message-color: var(--brown-color);

  /* 選項 */
  --p-select-option-color: var(--deep-brown-color);
  --p-select-option-focus-color: var(--deep-brown-color);
  --p-select-option-focus-background: var(--light-beige-hover-color);

  /* 已選取項目 */
  --p-select-option-selected-color: var(--deep-brown-color);
  --p-select-option-selected-background: var(--deep-beige-color);
  --p-select-option-selected-focus-color: var(--deep-brown-color);
  --p-select-option-selected-focus-background: var(--deep-beige-hover-color);
}

.app-select span {
  flex-shrink: 0;
  font-size: var(--font-size-subtitle);
}

.app-select-horizontal {
  flex-direction: row;
  align-items: center;
}

.select-container {
  width: 100%;
  min-width: 0;
}

.select-container :deep(.p-select) {
  box-sizing: border-box;
  width: 100%;
  border-radius: 6px;
  border: 1.6px solid color-mix(in srgb, var(--deep-beige-hover-color) 70%, transparent);
  background-color: var(--light-beige-color);
  outline: none;
  box-shadow: none;
}

.select-container :deep(.p-select:not(.p-disabled):hover),
.select-container :deep(.p-select:not(.p-disabled).p-focus) {
  border-color: var(--brown-color);
}

.select-container :deep(.p-select.p-disabled) {
  background-color: var(--deep-beige-color);
}

.select-container :deep(.p-select-label) {
  padding: 15px 8px 15px 10px;
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

.select-container :deep(.p-select-label.p-placeholder) {
  color: var(--brown-color);
}

.select-container :deep(.p-select-dropdown) {
  width: 40px;
}

/* 選項過多時，允許在選單內上下捲動 */
:global(.app-select-overlay .p-select-list-container) {
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* 下拉選單的每個選項 */
:global(.app-select-overlay .p-select-option) {
  padding: 15px 10px;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

/* 無資料及搜尋無結果的提示 */
:global(.app-select-overlay .p-select-empty-message) {
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}
</style>
