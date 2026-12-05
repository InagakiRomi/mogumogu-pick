<script setup lang="ts">
import { Icon } from '@iconify/vue'
import Tag from 'primevue/tag'
import Paginator from 'primevue/paginator'
import AppButton from '@/components/common/AppButton.vue'

/** 卡片文字與圖示格式 */
interface CardText {
  text: string
  icon?: string
}

/** 卡片資料格式 */
interface CardItem {
  id: number | string
  title: string
  imageUrl?: string | null
  imageAlt?: string
  placeholderIcon?: string
  tag?: string | null
  description?: string | null
  details?: CardText[]
  footer?: CardText | null
}

/** 元件參數與預設值 */
withDefaults(
  defineProps<{
    title: string
    items: CardItem[]
    loading?: boolean
    countUnit?: string
    emptyMessage?: string
    loadingMessage?: string
    showImage?: boolean
    actionLabel?: string
    page?: number
    pageSize?: number
    totalRecords?: number
  }>(),
  {
    loading: false,
    countUnit: '筆資料',
    emptyMessage: '找不到符合條件的資料',
    loadingMessage: '載入中...',
    showImage: true,
    page: 0,
    pageSize: 20,
  },
)

/** 卡片操作與分頁事件 */
const emit = defineEmits<{
  'item-action': [item: CardItem]
  'page-change': [page: number]
}>()
</script>

<template>
  <main class="app-card-page">
    <!-- 搜尋與篩選區 -->
    <slot name="search">
      <slot />
    </slot>

    <section class="app-card-list" :aria-label="title" :aria-busy="loading">
      <!-- 清單標題與資料筆數 -->
      <header class="app-card-list-header">
        <div class="app-card-list-heading">
          <div class="app-card-list-heading-text">
            <h2 class="app-card-list-title">{{ title }}</h2>
            <p v-if="!loading" class="app-card-list-count">
              目前顯示 {{ items.length }} {{ countUnit }}
              <template v-if="totalRecords !== undefined">，共 {{ totalRecords }} {{ countUnit }}</template>
            </p>
          </div>
          <!-- 標題右側操作區，可自訂按鈕 -->
          <div v-if="$slots['header-actions']" class="app-card-header-actions">
            <slot name="header-actions" />
          </div>
        </div>
      </header>

      <!-- 載入中 -->
      <div v-if="loading" class="app-card-list-state" role="status">{{ loadingMessage }}</div>

      <!-- 無資料 -->
      <div v-else-if="!items.length" class="app-card-list-state" role="status">
        {{ emptyMessage }}
      </div>

      <!-- 卡片清單 -->
      <div v-else class="app-card-items">
        <article v-for="item in items" :key="item.id" class="app-card">
          <!-- 卡片圖片 -->
          <div v-if="showImage" class="app-card-image-wrapper">
            <img
              v-if="item.imageUrl"
              :src="item.imageUrl"
              :alt="item.imageAlt ?? item.title"
              class="app-card-image"
              loading="lazy"
            />
            <!-- 無圖片時顯示預設圖示 -->
            <div v-else class="app-card-placeholder" role="img" aria-label="無圖片">
              <Icon
                :icon="item.placeholderIcon || 'lucide:image'"
                class="app-card-placeholder-icon"
                aria-hidden="true"
              />
            </div>
          </div>

          <!-- 卡片內容 -->
          <div class="app-card-content">
            <div class="app-card-info">
              <!-- 卡片標題與分類 -->
              <div class="app-card-heading">
                <Tag v-if="item.tag" :value="item.tag" class="app-card-category" />
                <h3 class="app-card-title">{{ item.title }}</h3>
              </div>

              <!-- 卡片詳細資料與描述，可自訂內容 -->
              <slot name="item-content" :item="item">
                <div
                  v-for="(detail, index) in item.details || []"
                  :key="index"
                  class="app-card-detail"
                >
                  <Icon
                    v-if="detail.icon"
                    :icon="detail.icon"
                    class="app-card-info-icon"
                    aria-hidden="true"
                  />
                  <span>{{ detail.text }}</span>
                </div>
                <p v-if="item.description?.trim()" class="app-card-description">
                  {{ item.description }}
                </p>
              </slot>
            </div>

            <!-- 卡片底部資訊與操作按鈕 -->
            <footer
              v-if="item.footer || $slots['item-footer'] || $slots['item-actions'] || actionLabel"
              class="app-card-footer"
            >
              <!-- 底部資訊，可自訂內容 -->
              <div v-if="item.footer || $slots['item-footer']" class="app-card-footer-info">
                <slot name="item-footer" :item="item">
                  <Icon
                    v-if="item.footer?.icon"
                    :icon="item.footer.icon"
                    class="app-card-info-icon"
                    aria-hidden="true"
                  />
                  <span v-if="item.footer">{{ item.footer.text }}</span>
                </slot>
              </div>

              <!-- 操作按鈕，可自訂內容 -->
              <div v-if="$slots['item-actions'] || actionLabel" class="app-card-actions">
                <slot name="item-actions" :item="item">
                  <AppButton
                    v-if="actionLabel"
                    :label="actionLabel"
                    type="button"
                    @click="emit('item-action', item)"
                  />
                </slot>
              </div>
            </footer>
          </div>
        </article>
      </div>
      <!-- 簡約分頁：未提供總筆數或只有一頁時不顯示 -->
      <Paginator
        v-if="!loading && totalRecords !== undefined && totalRecords > pageSize"
        :first="page * pageSize"
        :rows="pageSize"
        :totalRecords="totalRecords"
        :pageLinkSize="5"
        template="PrevPageLink PageLinks NextPageLink"
        class="app-card-paginator"
        @page="emit('page-change', $event.page)"
      />
    </section>
    <!-- 自訂對話視窗 -->
    <slot name="dialogs" />
  </main>
</template>

<style scoped>
/* 頁面容器 */
.app-card-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1200px;
  font-size: var(--font-size-body);
  margin: 0 auto;
  padding: 24px;
}

/* 卡片清單容器 */
.app-card-list {
  padding: 24px;
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 16px;
  background-color: var(--light-beige-color);
  color: var(--deep-brown-color);
}

/* 清單標題與資料筆數 */
.app-card-list-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--deep-beige-hover-color) 70%, transparent);
}

.app-card-list-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.app-card-list-heading-text {
  min-width: 0;
}

.app-card-header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-left: auto;
}

.app-card-list-title {
  margin: 0;
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}

.app-card-list-count {
  margin: 4px 0 0;
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

/* 卡片排列與分隔線 */
.app-card-items {
  display: flex;
  flex-direction: column;
}

.app-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 1.5rem;
  gap: 1rem;
}

.app-card + .app-card {
  border-top: 1px solid var(--deep-beige-hover-color);
}

/* 卡片圖片與預設圖示 */
.app-card-image-wrapper {
  flex-shrink: 0;
  min-width: 0;
  width: 100%;
}

.app-card-image,
.app-card-placeholder {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: var(--p-content-border-radius, 6px);
  background-color: var(--deep-beige-color);
}

.app-card-image {
  object-fit: cover;
}

.app-card-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--brown-color);
}

.app-card-placeholder-icon {
  width: 48px;
  height: 48px;
  opacity: 0.7;
}

/* 卡片內容與詳細資訊 */
.app-card-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  gap: 1rem;
}

.app-card-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  gap: 0.5rem;
}

.app-card-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-width: 0;
  max-width: 100%;
  align-self: stretch;
}

/* 卡片標題與詳細資訊之間的淺色分隔線 */
.app-card-heading:not(:last-child) {
  padding-bottom: 8px;
  border-bottom: 1px solid color-mix(in srgb, var(--deep-beige-hover-color) 50%, transparent);
}

.app-card-category {
  flex-shrink: 0;
  max-width: 100%;
  padding: 6px 12px;
  font-size: var(--font-size-body);
  overflow-wrap: anywhere;
  background-color: var(--deep-beige-color);
  color: var(--deep-brown-color);
}

.app-card-title {
  margin: 0;
  color: var(--deep-brown-color);
  font-size: var(--font-size-subtitle);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.app-card-detail,
.app-card-footer-info {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  min-width: 0;
  color: var(--brown-color);
  font-size: var(--font-size-body);
  overflow-wrap: anywhere;
}

.app-card-info-icon {
  flex-shrink: 0;
  width: 17px;
  height: 17px;
  margin-top: 2px;
}

.app-card-description {
  margin: 0;
  color: var(--brown-color);
  font-size: var(--font-size-body);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* 卡片底部與操作按鈕 */
.app-card-footer {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 2rem;
  min-width: 0;
}

.app-card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

/* 載入中與無資料提示 */
.app-card-list-state {
  padding: 32px 16px;
  color: var(--brown-color);
  text-align: center;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

/* 簡約分頁：沿用網站米色與咖啡色系 */
.app-card-paginator {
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

.app-card-paginator :deep(.p-paginator-page.p-paginator-page-selected),
.app-card-paginator :deep(.p-paginator-page.p-highlight) {
  background-color: var(--deep-beige-color);
  color: var(--deep-brown-color);
  font-weight: var(--font-weight-bold, 600);
  border-radius: 50%;
}

/* 響應式版面 */
@media (min-width: 640px) {
  .app-card {
    flex-direction: row;
    align-items: center;
  }

  .app-card-image-wrapper {
    width: 10rem;
  }
}

@media (min-width: 768px) {
  .app-card-content {
    flex-direction: row;
    align-items: flex-start;
  }

  .app-card-footer {
    align-items: flex-end;
    flex: 0 1 auto;
    max-width: 45%;
  }

  .app-card-actions {
    justify-content: flex-end;
  }
}

@media (max-width: 600px) {
  .app-card-page {
    padding: 12px;
    gap: 16px;
  }

  .app-card-list {
    padding: 12px;
  }
}
</style>
