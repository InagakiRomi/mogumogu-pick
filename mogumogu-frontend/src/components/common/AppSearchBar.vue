<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

import SelectButton from 'primevue/selectbutton'

import AppInput from '@/components/common/AppInput.vue'
import AppSelect from '@/components/common/AppSelect.vue'
import AppButton from '@/components/common/AppButton.vue'

interface SortOption {
  label: string
  value: string
  disabled?: boolean
}

interface Props {
  idPrefix?: string
  title?: string
  keywordLabel?: string
  placeholder?: string
  sortLabel?: string
  sortOptions?: SortOption[]
  categoryOptions?: string[]
}

const {
  idPrefix = 'app-search',
  title,
  keywordLabel = '關鍵字',
  placeholder = '輸入關鍵字',
  sortLabel = '排序方式',
  sortOptions = [],
  categoryOptions = [],
} = defineProps<Props>()

// 搜尋條件雙向綁定
const keyword = defineModel<string>('keyword', { required: true })
const sort = defineModel<string>('sort', { default: '' })
const categories = defineModel<string[]>('categories', { default: () => [] })

// 搜尋及重設事件
const emit = defineEmits<{
  search: []
  reset: []
}>()

// 建立分類選項
const categoryItems = computed(() => {
  const items = categoryOptions.map((category) => {
    return {
      label: category,
      value: category,
    }
  })

  return [{ label: '全部', value: null }, ...items]
})

// 轉換單選分類與分類陣列
const selectedCategory = computed<string | null>({
  get() {
    return categories.value[0] ?? null
  },

  set(category) {
    if (category === null) {
      categories.value = []
    } else {
      categories.value = [category]
    }
  },
})
</script>

<template>
  <section class="app-search-bar">
    <h2 v-if="title" class="search-title">{{ title }}</h2>

    <!-- 關鍵字搜尋 -->
    <div class="search-row">
      <div class="keyword-field">
        <Icon icon="mdi:magnify" class="search-icon" />

        <AppInput
          :id="`${idPrefix}-keyword`"
          v-model="keyword"
          :label="keywordLabel"
          :placeholder="placeholder"
          class="keyword-input"
          @keyup.enter="emit('search')"
        />
      </div>

      <AppButton label="搜尋" class="search-button" @click="emit('search')" />
    </div>

    <!-- 排序方式 -->
    <div v-if="sortOptions.length" class="filter-row">
      <AppSelect
        :id="`${idPrefix}-sort`"
        v-model="sort"
        :label="sortLabel"
        :options="sortOptions"
        append-to="self"
      />
    </div>

    <!-- 分類選項 -->
    <SelectButton
      v-if="categoryOptions.length"
      v-model="selectedCategory"
      :options="categoryItems"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      aria-label="分類選項"
      unstyled
      class="category-list"
      :pt="{ pcToggleButton: { root: { class: 'category-button' } } }"
    />

    <!-- 底部功能列 -->
    <div class="filter-footer">
      <AppButton
        type="button"
        label="清除篩選條件"
        class="reset-button"
        unstyled
        @click="emit('reset')"
      />
    </div>
  </section>
</template>

<style scoped>
/* 搜尋面板 */
.app-search-bar {
  --search-control-height: 42px;

  width: 100%;
  padding: 24px;
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 16px;
  background-color: var(--light-beige-color);
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
}

.search-title {
  margin: 0 0 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--deep-beige-hover-color) 70%, transparent);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}

/* 關鍵字搜尋 */
.search-row {
  display: flex;
  gap: 12px;
  align-items: stretch;
  margin-bottom: 16px;
}

.keyword-field {
  position: relative;
  flex: 1;
  min-width: 0;
}

.search-icon {
  position: absolute;
  top: 50%;
  left: 12px;
  transform: translateY(-50%);
  color: var(--brown-color);
  font-size: 22px;
  pointer-events: none;
  z-index: 1;
}

/* 搜尋列元件高度（僅影響此元件） */
.keyword-field :deep(input.keyword-input),
.filter-row :deep(.p-select),
.search-row :deep(.p-button) {
  box-sizing: border-box;
  height: var(--search-control-height);
  font-size: var(--font-size-body);
}

.keyword-field :deep(input.keyword-input) {
  padding: 0 8px 0 42px;
}

.keyword-field :deep(input.keyword-input::placeholder) {
  font-size: var(--font-size-body);
}

.filter-row :deep(.p-select-label) {
  display: flex;
  align-items: center;
  padding: 0 8px 0 10px;
  font-size: var(--font-size-body);
}

.search-row :deep(.p-button) {
  padding: 0 20px;
}

/* 保留無可見標籤的搜尋列，仍提供無障礙名稱 */
.keyword-field :deep(.app-input > label),
.filter-row :deep(.app-select > span) {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.search-button {
  flex-shrink: 0;
}

/* 排序方式 */
.filter-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin-bottom: 20px;
}

.filter-row > * {
  min-width: 0;
}

/* 下拉選單展開後的選項高度 */
.filter-row :deep(.p-select-option) {
  box-sizing: border-box;
  height: var(--search-control-height);
  display: flex;
  align-items: center;
  padding: 0 10px;
  font-size: var(--font-size-body);
}

/* 分類選項 */
.category-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.category-list :deep(.category-button) {
  padding: 8px 16px;
  border: none;
  border-radius: 24px;
  background-color: var(--deep-beige-color);
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: background-color 0.2s;
}

.category-list :deep(.category-button:hover) {
  background-color: var(--deep-beige-hover-color);
}

.category-list :deep(.category-button[aria-pressed='true']) {
  background-color: var(--deep-pink-color);
  color: white;
}

.category-list :deep(.category-button[aria-pressed='true']:hover) {
  background-color: var(--deep-pink-hover-color);
}

/* 底部功能列 */
.filter-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--deep-beige-hover-color);
}

/* 僅覆蓋搜尋列內AppButton的樣式，其他頁面不受影響 */
.filter-footer :deep(.primary-button.reset-button) {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: none;
  background: transparent;
  font-size: var(--font-size-body);
  color: var(--deep-pink-color);
  cursor: pointer;
}

.filter-footer :deep(.primary-button.reset-button:not(:disabled):hover),
.filter-footer :deep(.primary-button.reset-button:not(:disabled):active) {
  background: transparent;
  border-color: transparent;
}

.filter-footer :deep(.primary-button.reset-button:hover) {
  text-decoration: underline;
}

/* 手機版 */
@media (max-width: 600px) {
  .app-search-bar {
    padding: 16px;
  }

  .category-list :deep(.category-button) {
    padding: 6px 12px;
  }
}
</style>
