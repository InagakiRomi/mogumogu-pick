<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { isAxiosError } from 'axios'
import { Icon } from '@iconify/vue'
import ProgressBar from 'primevue/progressbar'
import AppButton from '@/components/common/AppButton.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppLoading from '@/components/common/AppLoading.vue'
import AppSelect from '@/components/common/AppSelect.vue'
import RestaurantSummary from '@/components/restaurant/RestaurantSummary.vue'
import { useErrorDialog, isGlobalError } from '@/composables/useErrorDialog'
import { restaurantRandomApi } from '@/api/restaurantRandomApi'
import { useRestaurantCategories } from '@/composables/useRestaurantCategories'
import { useAuthStore } from '@/stores/authStore'
import type { RestaurantRandomResponse } from '@/types/restaurantRandomType'
import type { RestaurantResponse } from '@/types/restaurantType'

const authStore = useAuthStore()

/** 抽選結果與已選擇的餐廳 */
const randomResult = ref<RestaurantRandomResponse | null>(null)
const chosenRestaurant = ref<RestaurantResponse | null>(null)
const restaurant = computed(() => chosenRestaurant.value ?? randomResult.value?.restaurant)

/** 操作狀態 */
const action = ref<'random' | 'clear' | 'choose' | null>(null)
const loading = computed(() => action.value !== null)
const chooseVisible = ref(false)
const successVisible = ref(false)
const chooseError = ref('')
const { errorVisible, errorMessage, showError } = useErrorDialog()

/** 餐廳分類篩選，0 表示全部分類 */
const selectedCategoryId = ref<number | ''>(0)
const { restaurantCategories, categoriesLoading, loadRestaurantCategories } =
  useRestaurantCategories(showError)
const categoryOptions = computed(() => [
  { label: '全部分類', value: 0 },
  ...restaurantCategories.value.map((category) => ({
    label: category.categoryName,
    value: category.categoryId,
  })),
])

/** 切換分類時清除畫面結果，保留各分類的後端抽籤池 */
watch(selectedCategoryId, () => {
  randomResult.value = null
  chosenRestaurant.value = null
})

/** 載入目前群組的餐廳分類 */
watch(
  () => authStore.accessGroupId,
  async () => {
    selectedCategoryId.value = 0
    restaurantCategories.value = []
    randomResult.value = null
    chosenRestaurant.value = null
    chooseVisible.value = false
    successVisible.value = false
    await loadRestaurantCategories()
  },
  { immediate: true },
)

/** 依分類 ID 取得抽選餐廳的分類名稱 */
const categoryName = computed(() => {
  const categoryId = restaurant.value?.categoryId
  if (categoryId == null) return '未分類'

  return (
    restaurantCategories.value.find((category) => category.categoryId === categoryId)
      ?.categoryName ?? '未知分類'
  )
})

/** 剩餘餐廳比例 */
const remainingPercent = computed(() => {
  const result = randomResult.value
  if (!result || result.total <= 0) return 0
  return (result.remainingCount / result.total) * 100
})

/** 抽選餐廳 */
async function handleRandomRestaurant() {
  if (loading.value || categoriesLoading.value || authStore.accessGroupId == null) return
  action.value = 'random'
  const groupId = authStore.accessGroupId

  try {
    const response = await restaurantRandomApi.getRandomRestaurant(
      selectedCategoryId.value || undefined,
    )
    if (authStore.accessGroupId !== groupId) return
    randomResult.value = response
    chosenRestaurant.value = null
  } catch (error) {
    if (authStore.accessGroupId !== groupId || isGlobalError(error)) return

    if (isAxiosError(error) && error.response?.status === 404) {
      showError('目前分類沒有可抽選的餐廳，請選擇其他分類')
      return
    }
    showError('抽選餐廳失敗，請稍後再試')
  } finally {
    action.value = null
  }
}

/** 重置抽籤池 */
async function handleClearRandomPool() {
  if (loading.value || authStore.accessGroupId == null) return
  const groupId = authStore.accessGroupId
  action.value = 'clear'

  try {
    await restaurantRandomApi.clearRandomPool()
    if (authStore.accessGroupId !== groupId) return
    randomResult.value = null
    chosenRestaurant.value = null
  } catch (error) {
    if (authStore.accessGroupId === groupId && !isGlobalError(error)) {
      showError('重置抽選失敗，請稍後再試')
    }
  } finally {
    action.value = null
  }
}

/** 開啟選擇餐廳確認視窗 */
function openChooseDialog() {
  if (!randomResult.value || loading.value) return
  chooseError.value = ''
  chooseVisible.value = true
}

/** 確認選擇餐廳 */
async function handleChooseRestaurant() {
  if (!randomResult.value || loading.value || !chooseVisible.value) return
  action.value = 'choose'
  const groupId = authStore.accessGroupId
  chooseError.value = ''

  try {
    const response = await restaurantRandomApi.chooseRestaurant(
      randomResult.value.restaurant.restaurantId,
    )

    if (authStore.accessGroupId !== groupId) return

    // 後端已建立選擇紀錄並重置抽籤池
    chosenRestaurant.value = response
    randomResult.value = null
    chooseVisible.value = false
    successVisible.value = true
  } catch (error) {
    if (authStore.accessGroupId !== groupId || isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 403:
          chooseError.value = '沒有權限選擇此餐廳'
          return
        case 404:
          chooseError.value = '找不到此餐廳，請取消後重新抽選'
          return
      }
    }
    chooseError.value = '選擇餐廳失敗，請稍後再試'
  } finally {
    action.value = null
  }
}
</script>

<template>
  <main class="restaurant-random-page">
    <section class="random-panel" aria-labelledby="page-title" :aria-busy="loading">
      <header class="page-heading">
        <div class="page-title">
          <h1 id="page-title">抽選餐廳</h1>
          <p>今天吃什麼？</p>
        </div>

        <!-- 餐廳分類篩選 -->
        <div class="category-filter">
          <AppSelect
            id="random-category"
            v-model="selectedCategoryId"
            label="餐廳分類"
            layout="horizontal"
            :options="categoryOptions"
            :loading="categoriesLoading"
            :disabled="
              loading ||
              categoriesLoading ||
              chooseVisible ||
              successVisible ||
              authStore.accessGroupId == null
            "
          />
          <p v-if="authStore.accessGroupId == null" class="pool-caption">尚未取得群組資料。</p>
        </div>
      </header>

      <div class="section-heading">
        <h2 id="random-title" class="section-title">
          <Icon icon="lucide:utensils" aria-hidden="true" />
          今日的餐廳
        </h2>
        <span v-if="chosenRestaurant" class="chosen-label">
          <Icon icon="lucide:check" aria-hidden="true" /> 已選擇
        </span>
        <span v-else class="section-caption">{{ randomResult ? '抽選結果' : '尚未抽選' }}</span>
      </div>

      <!-- 抽選結果：沿用餐廳詳細頁的照片、備註與選擇紀錄版型 -->
      <div class="random-result" aria-live="polite">
        <Transition name="result" mode="out-in">
          <RestaurantSummary
            v-if="restaurant"
            :key="restaurant.restaurantId"
            :restaurant="restaurant"
            :category-name="categoryName"
            compact
          />

          <div v-else key="empty" class="random-placeholder">
            <Icon icon="lucide:dices" width="48" height="48" aria-hidden="true" />
            <h3>今天要吃哪一家？</h3>
            <p>選擇餐廳分類後，即可開始抽選。</p>
          </div>
        </Transition>

        <AppLoading
          :active="action === 'random'"
          title="餐廳抽選中..."
          :show-timer="false"
        />
      </div>

      <!-- 剩餘抽選數量 -->
      <div v-if="randomResult" class="pool-status">
        <div class="pool-heading">
          <span>本輪剩餘餐廳</span>
          <span class="pool-count">
            <strong>{{ randomResult.remainingCount }}</strong> / {{ randomResult.total }} 間
          </span>
        </div>
        <ProgressBar
          :value="remainingPercent"
          :show-value="false"
          aria-label="本輪剩餘餐廳比例"
          class="pool-progress"
        />
        <p class="pool-caption">
          {{
            randomResult.remainingCount === 0
              ? '本輪已抽完，再次抽選將開始新一輪。'
              : '本輪已抽過的餐廳不會重複出現。'
          }}
        </p>
      </div>
      <p v-else-if="chosenRestaurant" class="pool-caption chosen-caption">
        已儲存選擇紀錄，抽籤池已重置。
      </p>

      <!-- 操作按鈕 -->
      <div class="random-actions">
        <AppButton
          type="button"
          variant="pink"
          :disabled="loading || categoriesLoading || authStore.accessGroupId == null"
          :loading="action === 'random'"
          @click="handleRandomRestaurant"
        >
          <Icon icon="lucide:shuffle" width="20" height="20" aria-hidden="true" />
          <span>{{ randomResult ? '再抽一次' : '抽選餐廳' }}</span>
        </AppButton>
        <AppButton
          type="button"
          variant="green"
          :disabled="loading || !randomResult"
          @click="openChooseDialog"
        >
          <Icon icon="lucide:check" width="20" height="20" aria-hidden="true" />
          <span>選擇這間</span>
        </AppButton>
        <AppButton
          type="button"
          variant="beige"
          :disabled="loading || authStore.accessGroupId == null"
          :loading="action === 'clear'"
          @click="handleClearRandomPool"
        >
          <Icon icon="lucide:rotate-ccw" width="18" height="18" aria-hidden="true" />
          <span>重置抽選</span>
        </AppButton>
      </div>
    </section>

    <AppDialog
      v-model:visible="chooseVisible"
      type="confirm"
      title="選擇餐廳"
      :message="`確定要選擇「${randomResult?.restaurant.restaurantName ?? ''}」嗎？`"
      submit-label="確定選擇"
      :loading="action === 'choose'"
      :error-message="chooseError"
      @submit="handleChooseRestaurant"
    />
    <AppDialog
      v-model:visible="successVisible"
      type="success"
      title="餐廳已選擇"
      :message="`今天就吃「${chosenRestaurant?.restaurantName ?? ''}」吧！`"
    />
    <AppDialog
      v-model:visible="errorVisible"
      type="error"
      title="發生錯誤"
      :message="errorMessage"
    />
  </main>
</template>

<style scoped>
.restaurant-random-page {
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  box-sizing: border-box;
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.random-panel,
.random-panel * {
  box-sizing: border-box;
}

.random-panel {
  padding: clamp(20px, 4vw, 44px);
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 12px;
  background: var(--light-beige-color);
}

/* 頁面標題與分類篩選 */
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 24px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--deep-beige-hover-color);
}

.page-title h1 {
  margin: 0 0 8px;
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.045em;
}

.page-title p,
.pool-caption {
  margin: 0;
  color: var(--brown-color);
  font-weight: var(--font-weight-regular);
  line-height: 1.65;
}

.category-filter {
  width: 100%;
  max-width: 360px;
  min-width: 0;
}

.category-filter .pool-caption {
  margin-top: 8px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 13px;
  border-bottom: 2px solid var(--brown-color);
}

.section-caption {
  flex-shrink: 0;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  color: var(--brown-color);
}

.chosen-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--deep-green-color);
  font-size: var(--font-size-body);
}

.random-result {
  position: relative;
  min-height: 280px;
  padding: 24px 0 0;
}

.random-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  padding: 24px 16px;
  border-radius: 6px;
  background: var(--deep-beige-color);
  color: var(--brown-color);
  text-align: center;
}

.random-placeholder h3 {
  margin: 16px 0 8px;
  color: var(--deep-brown-color);
  font-size: var(--font-size-heading);
}

.random-placeholder p {
  margin: 0;
  font-weight: var(--font-weight-regular);
  line-height: 1.65;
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

.section-title svg {
  width: 1.1em;
  height: 1.1em;
  flex-shrink: 0;
}

.pool-status {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 20px;
}

.pool-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.pool-count {
  color: var(--brown-color);
  font-variant-numeric: tabular-nums;
}

.pool-count strong {
  color: var(--deep-brown-color);
  font-size: var(--font-size-heading);
}

.pool-progress {
  --p-progressbar-background: var(--light-pink-color);
  --p-progressbar-value-background: var(--deep-pink-color);
  height: 8px;
  background: var(--light-pink-color);
}

.pool-progress :deep(.p-progressbar-value) {
  background: var(--deep-pink-color);
}

.chosen-caption {
  margin-top: 16px;
  text-align: center;
}

.random-actions {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--deep-beige-hover-color);
}

.random-actions :deep(.p-button) {
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.result-enter-active,
.result-leave-active {
  transition: opacity 0.18s ease;
}

.result-enter-from,
.result-leave-to {
  opacity: 0;
}

/* 平板與手機 */
@media (max-width: 600px) {
  .page-heading {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .category-filter {
    max-width: none;
  }

  .random-actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .random-actions :deep(.p-button:first-child) {
    grid-column: 1 / -1;
  }
}

@media (max-width: 480px) {
  .restaurant-random-page {
    padding: 12px;
  }

  .random-panel {
    padding: 18px 16px;
  }

  .page-heading {
    margin-bottom: 20px;
    padding-bottom: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .result-enter-active,
  .result-leave-active {
    transition: none;
  }
}
</style>
