<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'
import type { MenuItem } from 'primevue/menuitem'

import AppSearchBar from '@/components/common/AppSearchBar.vue'
import AppCardList from '@/components/common/AppCardList.vue'
import AppList from '@/components/common/AppList.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppManageListDialog from '@/components/common/AppManageListDialog.vue'
import AppFormDialog from '@/components/common/AppFormDialog.vue'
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

/** 餐廳分類載入狀態 */
const categoriesLoading = ref(false)
const categoriesLoadFailed = ref(false)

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

// 新增與修改分類表單
const categoryAction = ref<'create' | 'update'>('create')
const categoryVisible = ref(false)
const categoryLoading = ref(false)
const categoryError = ref('')
const selectedEditCategoryId = ref<number | null>(null)
const categoryForm = ref({ categoryName: '' })
const isEditCategory = computed(() => categoryAction.value === 'update')

// 分類管理與刪除確認視窗
const categoryListVisible = ref(false)
const categoryDeleteVisible = ref(false)
const categoryDeleteLoading = ref(false)
const categoryDeleteError = ref('')
const selectedDeleteCategory = ref<RestaurantCategoryResponse | null>(null)

// 分類操作成功視窗
const categorySuccessVisible = ref(false)
const categorySuccessMessage = ref('')

const categoryFields = [
  {
    key: 'categoryName' as const,
    id: 'restaurant-category-name',
    type: 'input' as const,
    label: '分類名稱',
    placeholder: '請輸入分類名稱',
    requiredMessage: '請輸入分類名稱',
  },
]

/** 分類選單停用狀態 */
const categoryMenuDisabled = computed(
  () =>
    authStore.accessGroupId == null ||
    loading.value ||
    categoriesLoading.value ||
    categoryLoading.value ||
    categoryDeleteLoading.value ||
    categoryVisible.value ||
    categoryListVisible.value ||
    categoryDeleteVisible.value ||
    categorySuccessVisible.value ||
    addRestaurantVisible.value ||
    addRestaurantLoading.value ||
    addRestaurantSuccessVisible.value,
)

/** 餐廳與分類選單選項 */
const restaurantMenuItems = computed<MenuItem[]>(() => [
  {
    label: '新增餐廳',
    icon: 'pi pi-plus',
    disabled: authStore.accessGroupId == null || addRestaurantLoading.value,
    command: openAddRestaurantDialog,
  },
  { separator: true },
  {
    label: '新增分類',
    icon: 'pi pi-plus',
    disabled: categoryMenuDisabled.value,
    command: () => openCategoryDialog('create'),
  },
  {
    label: '編輯/刪除分類',
    icon: 'pi pi-pencil',
    disabled:
      categoryMenuDisabled.value || categoriesLoadFailed.value || !restaurantCategories.value.length,
    command: openCategoryListDialog,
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

/** 開啟分類管理視窗 */
function openCategoryListDialog() {
  if (categoryMenuDisabled.value || categoriesLoadFailed.value || !restaurantCategories.value.length)
    return

  categoryListVisible.value = true
}

/** 開啟新增或修改分類視窗 */
function openCategoryDialog(action: 'create' | 'update', category?: RestaurantCategoryResponse) {
  if (
    authStore.accessGroupId == null ||
    categoriesLoading.value ||
    categoryLoading.value ||
    categoryDeleteLoading.value
  ) return
  if (action === 'update' && !category) return

  categoryAction.value = action
  selectedEditCategoryId.value = category?.categoryId ?? null
  categoryForm.value = {
    categoryName: category?.categoryName ?? '',
  }
  categoryError.value = ''
  categoryVisible.value = true
}

/** 更新搜尋條件中的分類名稱，刪除時移除該分類 */
function updateCategoryFilters(oldName: string, newName?: string) {
  for (const searchFilters of [filters.value, appliedFilters.value]) {
    searchFilters.categories = searchFilters.categories.flatMap((name) =>
      name === oldName ? (newName === undefined ? [] : [newName]) : [name],
    )
  }
}

/** 新增或修改分類 */
async function handleCategorySubmit() {
  if (!categoryVisible.value || categoryLoading.value) return

  const groupId = authStore.accessGroupId
  const currentRoute = router.currentRoute.value
  const categoryId = selectedEditCategoryId.value
  const name = categoryForm.value.categoryName.trim()
  const editing = isEditCategory.value
  const actionName = editing ? '修改分類' : '新增分類'
  categoryError.value = ''

  if (groupId == null) {
    categoryError.value = '無法取得群組資料'
    return
  }
  if (!name) {
    categoryError.value = '請輸入分類名稱'
    return
  }
  if (editing && typeof categoryId !== 'number') {
    categoryError.value = '找不到要修改的分類'
    return
  }

  categoryLoading.value = true

  try {
    if (editing && typeof categoryId === 'number') {
      const oldName = restaurantCategories.value.find(
        (category) => category.categoryId === categoryId,
      )?.categoryName
      const response = await restaurantCategoryApi.updateRestaurantCategory(categoryId, {
        categoryName: name,
      })
      if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

      restaurantCategories.value = restaurantCategories.value.map((category) =>
        category.categoryId === categoryId ? response : category,
      )

      // 保留原本選取的分類，並同步修改篩選名稱
      if (oldName !== undefined) updateCategoryFilters(oldName, response.categoryName)
    } else {
      const response = await restaurantCategoryApi.createRestaurantCategory(name)
      if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

      // 新增成功後先關閉表單，避免重新載入失敗時重複送出
      categoryVisible.value = false

      if (!categoriesLoadFailed.value) {
        restaurantCategories.value.push(response)
      } else {
        await loadRestaurantCategories('分類已新增，但取得分類清單失敗，請重新整理頁面')
        if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return
        if (categoriesLoadFailed.value) return
      }
    }

    categoryVisible.value = false
    categorySuccessMessage.value = `${actionName}成功`
    categorySuccessVisible.value = true
  } catch (error) {
    if (
      router.currentRoute.value !== currentRoute ||
      authStore.accessGroupId !== groupId ||
      isGlobalError(error)
    ) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          categoryError.value = '分類資料格式不正確'
          return
        case 403:
          categoryError.value = `沒有權限${actionName}`
          return
        case 404:
          categoryError.value = '找不到群組或分類'
          return
        case 409:
          categoryError.value = '已有重複的分類名稱'
          return
      }
    }

    categoryError.value = `${actionName}失敗，請稍後再試`
  } finally {
    categoryLoading.value = false
  }
}

/** 開啟刪除分類確認視窗 */
function openDeleteCategoryDialog(category: RestaurantCategoryResponse) {
  if (!categoryListVisible.value || categoryDeleteLoading.value || categoryLoading.value) return

  selectedDeleteCategory.value = category
  categoryDeleteError.value = ''
  categoryDeleteVisible.value = true
}

/** 刪除分類 */
async function handleDeleteCategory() {
  if (!selectedDeleteCategory.value || !categoryDeleteVisible.value || categoryDeleteLoading.value)
    return

  const groupId = authStore.accessGroupId
  const currentRoute = router.currentRoute.value
  const { categoryId, categoryName } = selectedDeleteCategory.value
  categoryDeleteError.value = ''

  if (groupId == null) {
    categoryDeleteError.value = '無法取得群組資料'
    return
  }

  categoryDeleteLoading.value = true

  try {
    await restaurantCategoryApi.deleteRestaurantCategory(categoryId)
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

    const shouldReload = appliedFilters.value.categories.includes(categoryName)

    // 刪除成功後直接更新分類清單及搜尋條件
    restaurantCategories.value = restaurantCategories.value.filter(
      (category) => category.categoryId !== categoryId,
    )
    updateCategoryFilters(categoryName)
    categoryDeleteVisible.value = false
    selectedDeleteCategory.value = null

    // 若目前正依被刪除的分類搜尋，重新取得第一頁餐廳
    if (shouldReload) {
      await loadRestaurants(0)
    }
  } catch (error) {
    if (
      router.currentRoute.value !== currentRoute ||
      authStore.accessGroupId !== groupId ||
      isGlobalError(error)
    ) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 403:
          categoryDeleteError.value = '沒有權限刪除此分類'
          return
        case 404:
          categoryDeleteError.value = '找不到分類'
          return
        case 409:
          categoryDeleteError.value = '不能刪除僅有的分類，或此分類仍有餐廳使用'
          return
      }
    }

    categoryDeleteError.value = '刪除分類失敗，請稍後再試'
  } finally {
    categoryDeleteLoading.value = false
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
async function loadRestaurantCategories(failureMessage = '取得餐廳分類失敗，請稍後再試') {
  const groupId = authStore.accessGroupId

  if (groupId == null) {
    categoriesLoadFailed.value = true
    showError('無法取得群組資料')
    return
  }

  const currentRoute = router.currentRoute.value
  categoriesLoading.value = true

  try {
    // 呼叫餐廳分類 API
    const response = await restaurantCategoryApi.getRestaurantCategories(groupId)
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

    restaurantCategories.value = response
    categoriesLoadFailed.value = false
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

    categoriesLoadFailed.value = true

    // 已由Axios全域處理的錯誤
    if (isGlobalError(error)) return

    showError(failureMessage)
  } finally {
    categoriesLoading.value = false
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

    <!-- 分類管理 -->
    <AppManageListDialog
      v-model:visible="categoryListVisible"
      title="編輯/刪除分類"
      :description="`共 ${restaurantCategories.length} 個分類`"
      :items="restaurantCategories"
      :item-key="(category: RestaurantCategoryResponse) => category.categoryId"
      :item-label="(category: RestaurantCategoryResponse) => category.categoryName"
      empty-message="尚未新增分類"
      type="button"
      :disabled="categoryLoading || categoryDeleteLoading"
      @edit="openCategoryDialog('update', $event)"
      @delete="openDeleteCategoryDialog"
    />

    <!-- 刪除分類確認視窗 -->
    <AppDialog
      v-model:visible="categoryDeleteVisible"
      type="confirm"
      title="刪除分類"
      submit-label="確定刪除"
      :loading="categoryDeleteLoading"
      :error-message="categoryDeleteError"
      @submit="handleDeleteCategory"
    >
      <p>確定要刪除「{{ selectedDeleteCategory?.categoryName }}」嗎？</p>
      <p>刪除後將無法復原。</p>
    </AppDialog>

    <!-- 新增與修改分類 -->
    <AppFormDialog
      v-model:visible="categoryVisible"
      v-model="categoryForm"
      v-model:error-message="categoryError"
      :title="isEditCategory ? '修改分類' : '新增分類'"
      :submit-label="isEditCategory ? '儲存' : '新增'"
      :fields="categoryFields"
      :loading="categoryLoading"
      @submit="handleCategorySubmit"
    />

    <AppDialog
      v-model:visible="categorySuccessVisible"
      type="success"
      :message="categorySuccessMessage"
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
