<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { RestaurantResponse } from '@/types/restaurantType'
import { formatDateTime } from '@/utils/dateUtils'

withDefaults(
  defineProps<{
    restaurant: RestaurantResponse
    categoryName: string
    compact?: boolean
  }>(),
  { compact: false },
)
</script>

<template>
  <div class="restaurant-summary" :class="{ 'restaurant-summary--compact': compact }">
    <header class="restaurant-header">
      <div class="restaurant-heading">
        <span class="restaurant-category">{{ categoryName }}</span>
        <component :is="compact ? 'h3' : 'h1'" class="restaurant-name">
          {{ restaurant.restaurantName }}
        </component>
        <div class="restaurant-address">
          <Icon icon="lucide:map-pin" aria-hidden="true" />
          <span>{{ restaurant.address?.trim() || '尚未填寫地址' }}</span>
        </div>
      </div>
      <div v-if="$slots.actions" class="restaurant-actions">
        <slot name="actions" />
      </div>
    </header>

    <!-- 餐廳照片與個人紀錄 -->
    <div class="restaurant-overview">
      <div class="restaurant-photo">
        <img
          v-if="restaurant.imageUrl"
          :src="restaurant.imageUrl"
          :alt="restaurant.restaurantName"
        />
        <div v-else class="restaurant-placeholder">
          <Icon icon="lucide:utensils" width="40" height="40" aria-hidden="true" />
          <span>尚未上傳照片</span>
        </div>
      </div>

      <div class="restaurant-overview-content">
        <section class="restaurant-note" aria-label="餐廳備註">
          <component :is="compact ? 'h4' : 'h2'" class="section-title">
            <Icon icon="lucide:notebook-pen" aria-hidden="true" />
            餐廳備註
          </component>
          <p>{{ restaurant.note?.trim() || '尚未填寫備註' }}</p>
        </section>

        <section class="restaurant-record" aria-label="選擇紀錄">
          <div class="record-count">
            <div class="record-label">
              <Icon icon="lucide:shuffle" aria-hidden="true" />
              選擇次數
            </div>
            <div class="record-number">{{ restaurant.selectedCount }} <span>次</span></div>
          </div>
          <div class="record-date">
            <div class="record-label">
              <Icon icon="lucide:clock" aria-hidden="true" />
              上次選擇
            </div>
            <span class="record-date-value">
              {{ formatDateTime(restaurant.lastSelectedAt, '尚未選擇') }}
            </span>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.restaurant-summary,
.restaurant-summary * {
  box-sizing: border-box;
}

/* 店名與分類 */
.restaurant-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 24px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--deep-beige-hover-color);
}

.restaurant-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.restaurant-heading {
  min-width: 0;
}

.restaurant-category {
  display: inline-block;
  padding: 4px 11px;
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 3px;
  background: var(--deep-beige-color);
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.08em;
}

.restaurant-name {
  margin: 12px 0 10px;
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.045em;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.restaurant-address,
.record-label {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  color: var(--brown-color);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.restaurant-address svg,
.record-label svg,
.section-title svg {
  width: 1.1em;
  height: 1.1em;
  flex-shrink: 0;
}

.restaurant-address svg,
.record-label svg {
  margin-top: 0.25em;
}

/* 主照片與筆記 */
.restaurant-overview {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  align-items: stretch;
  gap: clamp(20px, 3vw, 36px);
}

.restaurant-photo {
  position: relative;
  aspect-ratio: 4 / 3;
  min-width: 0;
  overflow: hidden;
  border-radius: 6px;
  background: var(--deep-beige-color);
}

.restaurant-photo img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.restaurant-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--brown-color);
}

.restaurant-overview-content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 26px;
  min-width: 0;
  padding: 6px 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.06em;
  line-height: 1.5;
}

.section-title svg {
  color: var(--brown-color);
}

.restaurant-note p {
  margin: 16px 0 0;
  color: var(--brown-color);
  line-height: 1.95;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* 個人選擇紀錄 */
.restaurant-record {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: center;
  padding: 20px 18px;
  border-radius: 6px;
  background: var(--deep-beige-color);
}

.record-label {
  font-size: var(--font-size-subtitle);
  font-weight: var(--font-weight-semibold);
}

.record-number {
  margin-top: 8px;
  font-size: var(--font-size-title);
  line-height: 1.15;
  font-weight: var(--font-weight-semibold);
  font-variant-numeric: tabular-nums;
}

.record-number span {
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.record-date {
  min-width: 0;
  padding-left: 16px;
  border-left: 1px solid var(--deep-beige-hover-color);
}

.record-date-value {
  display: block;
  margin-top: 10px;
  font-size: var(--font-size-body);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

/* 抽選頁已有上方分隔線，保留原本較緊湊的標題 */
.restaurant-summary--compact .restaurant-header {
  padding-bottom: 0;
  margin-bottom: 24px;
  border-bottom: 0;
}

@media (max-width: 820px) {
  .restaurant-overview {
    grid-template-columns: minmax(0, 1fr);
  }

  .restaurant-photo {
    aspect-ratio: 16 / 10;
  }

  .restaurant-overview-content {
    padding: 0;
  }
}

@media (max-width: 480px) {
  .restaurant-header {
    margin-bottom: 20px;
    padding-bottom: 18px;
  }

  .restaurant-record {
    padding: 16px 12px;
    gap: 8px;
  }

  .record-date {
    padding-left: 10px;
  }
}
</style>
