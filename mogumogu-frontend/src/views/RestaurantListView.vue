<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'
import type { MenuItem } from 'primevue/menuitem'

import AppSearchBar from '@/components/common/AppSearchBar.vue'
import AppCardList from '@/components/common/AppCardList.vue'
import AppList from '@/components/common/AppList.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import RestaurantFormDialog from '@/components/restaurant/RestaurantFormDialog.vue'
import { useErrorDialog, isGlobalError } from '@/composables/useErrorDialog'
import { restaurantCategoryApi } from '@/api/restaurantCategoryApi'
import { restaurantApi } from '@/api/restaurantApi'
import { useAuthStore } from '@/stores/authStore'
import { formatDateTime } from '@/utils/dateUtils'

import type { RestaurantResponse, RestaurantCreateRequest } from '@/types/restaurantType'
import type { RestaurantCategoryResponse } from '@/types/restaurantCategoryType'

/** 搜尋條件格式 */
interface SearchFilters {
  keyword: string
  categories: string[]
  sort: string
}

// 變數與狀態
const authStore = useAuthStore()
const router = useRouter()

// 錯誤視窗
const { errorVisible, errorMessage, showError } = useErrorDialog()

/** 餐廳分類資料 */
const restaurantCategories = ref<RestaurantCategoryResponse[]>([])

/** 餐廳清單 */
const restaurants = ref<RestaurantResponse[]>([])

/** 載入狀態 */
const loading = ref(false)

/** 分頁狀態：與後端 Pageable 一樣從第 0 頁開始 */
const page = ref(0)
const totalRecords = ref(0)
let latestRequestId = 0

// 新增餐廳視窗
const addRestaurantVisible = ref(false)
const addRestaurantLoading = ref(false)
const addRestaurantError = ref('')
const addRestaurantSuccessVisible = ref(false)

/** 餐廳選單選項 */
const restaurantMenuItems = computed<MenuItem[]>(() => [
  {
    label: '新增餐廳',
    icon: 'pi pi-plus',
    disabled: authStore.accessGroupId == null || addRestaurantLoading.value,
    command: openAddRestaurantDialog,
  },
])

/** 餐廳排序選項 */
const sortOptions = [
  { label: '最新新增', value: 'createdAt,desc' },
  { label: '最早建立', value: 'createdAt,asc' },
  { label: '選擇次數最多', value: 'selectedCount,desc' },
  { label: '選擇次數最少', value: 'selectedCount,asc' },
  { label: '近期選擇', value: 'lastSelectedAt,desc' },
]

/** 搜尋條件 */
const filters = ref<SearchFilters>(defaultFilters())

/** 已套用的搜尋條件，換頁時不使用尚未送出的篩選內容 */
const appliedFilters = ref<SearchFilters>(defaultFilters())

/** 餐廳分類名稱 */
const categories = computed(() =>
  restaurantCategories.value.map((category) => category.categoryName),
)

/** 餐廳分類 ID 與名稱的對應資料 */
const categoryNames = computed(
  () =>
    new Map(
      restaurantCategories.value.map((category) => [category.categoryId, category.categoryName]),
    ),
)

/** 將餐廳資料轉換成共用卡片格式 */
const cards = computed(() =>
  restaurants.value.map((restaurant) => ({
    id: restaurant.restaurantId,
    title: restaurant.restaurantName,
    imageUrl: restaurant.imageUrl,
    placeholderIcon: 'lucide:utensils',
    tag: getCategoryName(restaurant.categoryId),
    details: [
      {
        icon: 'lucide:map-pin',
        text: restaurant.address?.trim() || '尚未填寫地址',
      },
      {
        icon: 'lucide:clock',
        text: `上次選擇：${formatDateTime(restaurant.lastSelectedAt, '尚未選擇')}`,
      },
      {
        icon: 'lucide:calendar-plus',
        text: `新增時間：${formatDateTime(restaurant.createdAt)}`,
      },
    ],
    description: restaurant.note,
    footer: {
      icon: 'lucide:shuffle',
      text: `已選擇 ${restaurant.selectedCount} 次`,
    },
  })),
)

/** 前往餐廳詳細頁面 */
function handleRestaurantDetail(item: { id: number | string }) {
  router.push({
    name: 'restaurant-detail',
    params: {
      restaurantId: item.id,
    },
  })
}

/** 開啟新增餐廳視窗 */
function openAddRestaurantDialog() {
  if (authStore.accessGroupId == null || addRestaurantLoading.value) return

  addRestaurantError.value = ''
  addRestaurantVisible.value = true
}

/** 新增餐廳 */
async function handleAddRestaurant(request: RestaurantCreateRequest) {
  if (!addRestaurantVisible.value || addRestaurantLoading.value) return

  const groupId = authStore.accessGroupId
  addRestaurantError.value = ''

  if (groupId == null) {
    addRestaurantError.value = '無法取得群組資料'
    return
  }

  const currentRoute = router.currentRoute.value
  addRestaurantLoading.value = true

  try {
    await restaurantApi.createRestaurant(request)
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

    addRestaurantVisible.value = false
    addRestaurantSuccessVisible.value = true

    // 更新餐廳清單與總筆數，保留目前的搜尋條件及頁碼
    await loadRestaurants()
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return
    if (isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          addRestaurantError.value = '餐廳資料格式不正確'
          return
        case 403:
          addRestaurantError.value = '沒有權限新增餐廳'
          return
        case 404:
          addRestaurantError.value = '找不到群組或餐廳分類'
          return
      }
    }

    addRestaurantError.value = '新增餐廳失敗，請稍後再試'
  } finally {
    addRestaurantLoading.value = false
  }
}

/** 預設搜尋條件 */
function defaultFilters(): SearchFilters {
  return {
    keyword: '',
    categories: [],
    sort: 'createdAt,desc',
  }
}

/** 依分類ID取得分類名稱 */
function getCategoryName(categoryId: number | null): string {
  if (categoryId === null) return '未分類'
  return categoryNames.value.get(categoryId) ?? '未知分類'
}

/** 取得餐廳分類 */
async function loadRestaurantCategories() {
  const groupId = authStore.accessGroupId

  if (groupId == null) {
    showError('無法取得群組資料')
    return
  }

  const currentRoute = router.currentRoute.value

  try {
    // 呼叫餐廳分類 API
    restaurantCategories.value = await restaurantCategoryApi.getRestaurantCategories(groupId)
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (router.currentRoute.value !== currentRoute) return

    // 已由Axios全域處理的錯誤
    if (isGlobalError(error)) return

    showError('取得餐廳分類失敗，請稍後再試')
  }
}

/** 取得餐廳清單 */
async function loadRestaurants(targetPage = page.value, searchFilters = appliedFilters.value) {
  const groupId = authStore.accessGroupId

  if (groupId == null) {
    showError('無法取得群組資料')
    return
  }

  // 目前後端僅支援單一分類查詢
  if (searchFilters.categories.length > 1) {
    showError('目前僅支援選擇一個餐廳分類')
    return
  }

  const currentRoute = router.currentRoute.value

  const requestId = ++latestRequestId
  loading.value = true

  try {
    // 將分類名稱轉換成分類 ID
    const categoryId = restaurantCategories.value.find(
      (category) => category.categoryName === searchFilters.categories[0],
    )?.categoryId

    // 呼叫餐廳清單 API
    const response = await restaurantApi.getRestaurantsByGroupId(
      groupId,
      searchFilters.keyword.trim() || undefined,
      categoryId,
      targetPage,
      undefined,
      searchFilters.sort,
    )

    // 避免較早的請求覆蓋新的搜尋結果
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    // 取得餐廳清單與分頁狀態
    restaurants.value = response.data
    page.value = response.page
    totalRecords.value = response.total
    appliedFilters.value = searchFilters
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    // 已由Axios全域處理的錯誤
    if (isGlobalError(error)) return

    showError('取得餐廳清單失敗，請稍後再試')
  } finally {
    if (requestId === latestRequestId) loading.value = false
  }
}

/** 執行搜尋 */
async function handleSearch() {
  await loadRestaurants(0, {
    ...filters.value,
    categories: [...filters.value.categories],
  })
}

/** 切換頁碼 */
async function handlePageChange(nextPage: number) {
  if (nextPage === page.value || loading.value) return
  await loadRestaurants(nextPage)
}

/** 清除篩選條件並重新搜尋 */
function resetFilters() {
  filters.value = defaultFilters()
  handleSearch()
}

/** 頁面初始化 */
onMounted(async () => {
  await Promise.all([loadRestaurantCategories(), loadRestaurants()])
})
</script>

<template>
  <main class="app-list-page">
    <!-- 共用清單標題、資料狀態與分頁 -->
    <AppList
      title="餐廳清單"
      :item-count="cards.length"
      :loading="loading"
      count-unit="間餐廳"
      empty-message="找不到符合條件的餐廳"
      :page="page"
      :total-records="totalRecords"
      :menu-items="restaurantMenuItems"
      @page-change="handlePageChange"
    >
      <template #search>
        <AppSearchBar
          v-model:keyword="filters.keyword"
          v-model:categories="filters.categories"
          v-model:sort="filters.sort"
          id-prefix="restaurant"
          keyword-label="餐廳關鍵字"
          placeholder="輸入餐廳名稱或關鍵字"
          :category-options="categories"
          :sort-options="sortOptions"
          @search="handleSearch"
          @reset="resetFilters"
        />
      </template>

      <AppCardList :items="cards" action-label="詳細內容" @item-action="handleRestaurantDetail" />
    </AppList>

    <!-- 新增餐廳 -->
    <RestaurantFormDialog
      v-model:visible="addRestaurantVisible"
      v-model:error-message="addRestaurantError"
      :categories="restaurantCategories"
      :loading="addRestaurantLoading"
      @submit="handleAddRestaurant"
    />

    <AppDialog
      v-model:visible="addRestaurantSuccessVisible"
      type="success"
      message="新增餐廳成功"
    />

    <!-- 錯誤視窗 -->
    <AppDialog
      v-model:visible="errorVisible"
      type="error"
      title="發生錯誤"
      :message="errorMessage"
    />
  </main>
</template>
