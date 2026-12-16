<script setup lang="ts">
import Paginator from 'primevue/paginator'
import type { MenuItem } from 'primevue/menuitem'
import AppButton from '@/components/common/AppButton.vue'
import AppIconMenu from '@/components/common/AppIconMenu.vue'

/** 共用清單參數：不限制中間內容的資料格式 */
withDefaults(
  defineProps<{
    title: string
    /** 不使用公版容器外框與內距，供自訂版面使用 */
    bare?: boolean
    headerActionLabel?: string
    /** 選單項目直接傳給 AppIconMenu，點擊行為由頁面透過 command 定義 */
    menuItems?: MenuItem[]
    menuIcon?: string
    itemCount: number
    loading?: boolean
    countUnit?: string
    emptyMessage?: string
    loadingMessage?: string
    page?: number
    pageSize?: number
    totalRecords?: number
  }>(),
  {
    bare: false,
    loading: false,
    countUnit: '筆資料',
    emptyMessage: '找不到符合條件的資料',
    loadingMessage: '載入中...',
    page: 0,
    pageSize: 20,
  },
)

const emit = defineEmits<{
  'page-change': [page: number]
  'header-action': []
}>()
</script>

<template>
  <section :class="{ 'app-list': !bare }" :aria-label="title" :aria-busy="loading">
    <slot name="header">
      <header class="app-list-header">
        <div class="app-list-heading">
          <div class="app-list-heading-text">
            <h2 class="app-list-title">{{ title }}</h2>
            <p v-if="!loading" class="app-list-count">
              目前顯示 {{ itemCount }} {{ countUnit }}<span v-if="totalRecords !== undefined">，共 {{ totalRecords }} {{ countUnit }}</span>
            </p>
          </div>
          <div
            v-if="menuItems?.length || headerActionLabel || $slots['header-actions']"
            class="app-list-header-actions"
          >
            <slot name="header-actions">
              <AppIconMenu v-if="menuItems?.length" :items="menuItems" :icon="menuIcon" />
              <AppButton
                v-else-if="headerActionLabel"
                :label="headerActionLabel"
                type="button"
                @click="emit('header-action')"
              />
            </slot>
          </div>
        </div>
      </header>
    </slot>

    <div v-if="$slots.search" class="app-list-search">
      <slot name="search" />
    </div>

    <!-- 載入中與無資料狀態 -->
    <div v-if="loading" class="app-list-state" role="status">{{ loadingMessage }}</div>
    <template v-else-if="!itemCount">
      <slot name="empty">
        <div class="app-list-state" role="status">{{ emptyMessage }}</div>
      </slot>
    </template>

    <!-- 自訂清單內容 -->
    <slot v-else />

    <Paginator
      v-if="!loading && totalRecords !== undefined && totalRecords > pageSize"
      :first="page * pageSize"
      :rows="pageSize"
      :totalRecords="totalRecords"
      :pageLinkSize="5"
      template="PrevPageLink PageLinks NextPageLink"
      class="app-list-paginator"
      @page="emit('page-change', $event.page)"
    />
  </section>
</template>

<style>
/* 頁面容器 */
.app-list-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1200px;
  font-size: var(--font-size-body);
  margin: 0 auto;
  padding: 24px;
}

@media (max-width: 600px) {
  .app-list-page {
    padding: 12px;
    gap: 16px;
  }
}
</style>

<style scoped>
/* 卡片清單容器 */
.app-list {
  padding: 24px;
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 16px;
  background-color: var(--light-beige-color);
  color: var(--deep-brown-color);
}

/* 清單標題與資料筆數 */
.app-list-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--deep-beige-hover-color) 70%, transparent);
}

.app-list-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.app-list-heading-text {
  min-width: 0;
}

.app-list-header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-left: auto;
}

.app-list-title {
  margin: 0;
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}

.app-list-count {
  margin: 4px 0 0;
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

.app-list-search {
  margin-bottom: 16px;
}

/* 載入中與無資料提示 */
.app-list-state {
  padding: 32px 16px;
  color: var(--brown-color);
  text-align: center;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

/* 簡約分頁：沿用網站米色與咖啡色系 */
.app-list-paginator {
  margin-top: 16px;
  padding: 16px 0 0;
  border-top: 1px solid var(--deep-beige-hover-color);
  --p-paginator-background: transparent;
  --p-paginator-nav-button-color: var(--brown-color);
  --p-paginator-nav-button-hover-background: var(--deep-beige-color);
  --p-paginator-nav-button-hover-color: var(--deep-brown-color);
  --p-paginator-nav-button-selected-background: var(--deep-beige-color);
  --p-paginator-nav-button-selected-color: var(--deep-brown-color);
  --p-paginator-nav-button-border-radius: 50%;
  background: transparent;
}

.app-list-paginator :deep(.p-paginator-page.p-paginator-page-selected),
.app-list-paginator :deep(.p-paginator-page.p-highlight) {
  background-color: var(--deep-beige-color);
  color: var(--deep-brown-color);
  font-weight: var(--font-weight-bold, 600);
  border-radius: 50%;
}

/* 響應式版面 */
@media (max-width: 600px) {
  .app-list {
    padding: 12px;
  }
}
</style>
