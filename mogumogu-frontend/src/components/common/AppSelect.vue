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
        scroll-height="250px"
        append-to="self"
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

  /* 下拉箭頭 */
  --p-select-dropdown-color: var(--deep-brown-color);

  /* 下拉選單 */
  --p-select-overlay-background: var(--light-beige-color);
  --p-select-overlay-border-color: var(--deep-beige-hover-color);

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

.select-container :deep(.p-select-label) {
  padding: 15px 8px 15px 10px;
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

.select-container :deep(.p-select-dropdown) {
  width: 40px;
}

/* 下拉選單的每個選項 */
.app-select :deep(.p-select-option) {
  padding: 15px 10px !important;
}
</style>
