<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isAxiosError } from 'axios'
import { Icon } from '@iconify/vue'
import type { MenuItem } from 'primevue/menuitem'
import AppIconMenu from '@/components/common/AppIconMenu.vue'
import AppList from '@/components/common/AppList.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppFormDialog from '@/components/common/AppFormDialog.vue'
import RestaurantFormDialog from '@/components/restaurant/RestaurantFormDialog.vue'
import { useErrorDialog, isGlobalError } from '@/composables/useErrorDialog'
import { restaurantApi } from '@/api/restaurantApi'
import { dishApi } from '@/api/dishApi'
import { restaurantCategoryApi } from '@/api/restaurantCategoryApi'
import type { RestaurantCreateRequest, RestaurantResponse } from '@/types/restaurantType'
import type { DishResponse } from '@/types/dishType'
import type { RestaurantCategoryResponse } from '@/types/restaurantCategoryType'
import { formatDateTime } from '@/utils/dateUtils'

// 變數與狀態
const route = useRoute()
const router = useRouter()

// 錯誤視窗
const { errorVisible, errorMessage, showError } = useErrorDialog()

/** 餐廳資料 */
const restaurant = ref<RestaurantResponse | null>(null)

/** 餐廳分類資料 */
const restaurantCategories = ref<RestaurantCategoryResponse[]>([])

/** 載入狀態 */
const loading = ref(false)

/** 餐點資料 */
const dishes = ref<DishResponse[]>([])

/** 餐點載入失敗 */
const dishesLoadFailed = ref(false)

const dishPreviewLimit = 5
const showAllDishes = ref(false)

/** 依分類ID取得分類名稱 */
const categoryName = computed(() => {
  const categoryId = restaurant.value?.categoryId
  if (categoryId == null) return '未分類'

  return (
    restaurantCategories.value.find((category) => category.categoryId === categoryId)
      ?.categoryName ?? '未知分類'
  )
})

// 操作成功視窗
const successVisible = ref(false)
const successMessage = ref('')

// 修改餐廳表單
const editVisible = ref(false)
const editLoading = ref(false)
const editError = ref('')

/** 開啟修改餐廳視窗 */
function openEditRestaurantDialog() {
  if (!restaurant.value || loading.value || editLoading.value) return

  editError.value = ''
  editVisible.value = true
}

/** 修改餐廳 */
async function handleUpdateRestaurant(request: RestaurantCreateRequest) {
  if (!restaurant.value || !editVisible.value || editLoading.value) return

  const restaurantId = restaurant.value.restaurantId
  const currentRoute = router.currentRoute.value
  editError.value = ''
  editLoading.value = true

  try {
    const response = await restaurantApi.updateRestaurant(restaurantId, request)
    if (router.currentRoute.value !== currentRoute) return

    // API 回傳更新後的餐廳資料，直接更新畫面
    restaurant.value = response
    editVisible.value = false
    successMessage.value = '餐廳已修改成功'
    successVisible.value = true
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          editError.value = '餐廳資料格式不正確'
          return
        case 403:
          editError.value = '沒有權限修改此餐廳'
          return
        case 404:
          editError.value = '找不到餐廳或餐廳分類'
          return
        case 409:
          editError.value = '餐廳資料發生衝突'
          return
      }
    }

    editError.value = '修改餐廳失敗，請稍後再試'
  } finally {
    editLoading.value = false
  }
}

// 刪除餐廳
const deleteVisible = ref(false)
const deleteLoading = ref(false)
const deleteError = ref('')
const deleteSuccessVisible = ref(false)

/** 開啟刪除餐廳確認視窗 */
function openDeleteRestaurantDialog() {
  if (!restaurant.value || loading.value || deleteLoading.value) return

  deleteError.value = ''
  deleteVisible.value = true
}

/** 刪除餐廳 */
async function handleDeleteRestaurant() {
  if (!restaurant.value || !deleteVisible.value || deleteLoading.value) return

  const restaurantId = restaurant.value.restaurantId
  const currentRoute = router.currentRoute.value
  deleteError.value = ''
  deleteLoading.value = true

  try {
    await restaurantApi.deleteRestaurant(restaurantId)
    if (router.currentRoute.value !== currentRoute) return

    deleteVisible.value = false
    restaurant.value = null
    dishes.value = []
    showAllDishes.value = false
    dishEditMode.value = false
    deleteSuccessVisible.value = true
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 403:
          deleteError.value = '沒有權限刪除此餐廳'
          return
        case 404:
          deleteError.value = '找不到餐廳'
          return
        case 409:
          deleteError.value = '餐廳資料發生衝突，無法刪除'
          return
      }
    }

    deleteError.value = '刪除餐廳失敗，請稍後再試'
  } finally {
    deleteLoading.value = false
  }
}

/** 刪除成功後返回上一頁 */
function handleDeleteSuccess() {
  deleteSuccessVisible.value = false
  router.back()
}

// 新增與修改餐點表單
const dishAction = ref<'create' | 'update'>('create')
const dishVisible = ref(false)
const dishLoading = ref(false)
const dishError = ref('')

// 餐點編輯模式與刪除確認視窗
const dishEditMode = ref(false)
const dishDeleteVisible = ref(false)
const dishDeleteLoading = ref(false)
const dishDeleteError = ref('')
const selectedDeleteDish = ref<DishResponse | null>(null)

/** 主頁只顯示前五道餐點 */
const visibleDishes = computed(() => dishes.value.slice(0, dishPreviewLimit))
const selectedEditDishId = ref<number | null>(null)
const dishForm = ref({ dishName: '', price: '' })

const isEditDish = computed(() => dishAction.value === 'update')

const dishFields = [
  {
    key: 'dishName' as const,
    id: 'dish-name',
    type: 'input' as const,
    label: '餐點名稱',
    placeholder: '請輸入餐點名稱',
    requiredMessage: '請輸入餐點名稱',
  },
  {
    key: 'price' as const,
    id: 'dish-price',
    type: 'input' as const,
    label: '餐點價格',
    placeholder: '請輸入餐點價格',
    requiredMessage: '請輸入餐點價格',
    pattern: /^\d+$/,
    invalidMessage: '請輸入非負整數',
  },
]

/** 開啟全部餐點視窗，依操作決定是否顯示編輯按鈕 */
function openAllDishesDialog(editing = false) {
  dishEditMode.value = editing
  showAllDishes.value = true
}

/** 開啟新增或修改餐點視窗 */
function openDishDialog(action: 'create' | 'update', dish?: DishResponse) {
  if (!restaurant.value || loading.value || dishLoading.value || dishDeleteLoading.value) return
  if (action === 'update' && !dish) return

  dishAction.value = action
  selectedEditDishId.value = dish?.dishId ?? null
  dishForm.value = {
    dishName: dish?.dishName ?? '',
    price: dish ? String(dish.price) : '',
  }
  dishError.value = ''
  dishVisible.value = true
}

/** 新增或修改餐點 */
async function handleDishSubmit() {
  if (!restaurant.value || !dishVisible.value || dishLoading.value) return

  const restaurantId = restaurant.value.restaurantId
  const currentRoute = router.currentRoute.value
  const dishId = selectedEditDishId.value
  const { dishName, price } = dishForm.value
  const name = dishName.trim()
  const priceValue = Number(price)
  const editing = isEditDish.value
  const actionName = editing ? '修改餐點' : '新增餐點'
  dishError.value = ''

  if (!name) {
    dishError.value = '請輸入餐點名稱'
    return
  }
  if (!/^\d+$/.test(price) || !Number.isInteger(priceValue) || priceValue > 2147483647) {
    dishError.value = '請輸入有效的餐點價格（非負整數）'
    return
  }
  if (editing && typeof dishId !== 'number') {
    dishError.value = '找不到要修改的餐點'
    return
  }

  dishLoading.value = true

  try {
    if (editing && typeof dishId === 'number') {
      const response = await dishApi.updateDish(dishId, { dishName: name, price: priceValue })
      if (router.currentRoute.value !== currentRoute) return

      dishes.value = dishes.value.map((dish) => (dish.dishId === dishId ? response : dish))
    } else {
      const response = await dishApi.createDish({
        restaurantId,
        dishName: name,
        price: priceValue,
      })
      if (router.currentRoute.value !== currentRoute) return

      // 新增成功後先關閉表單，避免重新載入失敗時重複送出
      dishVisible.value = false

      if (!dishesLoadFailed.value) {
        dishes.value.push(response)
      } else {
        // 原本餐點載入失敗時，重新取得完整清單
        try {
          const allDishes = await dishApi.getDishes(restaurantId)
          if (router.currentRoute.value !== currentRoute) return
          dishes.value = allDishes
          dishesLoadFailed.value = false
        } catch (error) {
          if (router.currentRoute.value !== currentRoute || isGlobalError(error)) return
          showError('餐點已新增，但取得餐點清單失敗，請重新整理頁面')
          return
        }
      }
    }

    dishVisible.value = false
    successMessage.value = `${actionName}成功`
    successVisible.value = true
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          dishError.value = '餐點資料格式不正確'
          return
        case 403:
          dishError.value = `沒有權限${actionName}`
          return
        case 404:
          dishError.value = '找不到餐廳或餐點'
          return
        case 409:
          dishError.value = '已有重複的餐點名稱'
          return
      }
    }

    dishError.value = `${actionName}失敗，請稍後再試`
  } finally {
    dishLoading.value = false
  }
}

/** 開啟刪除餐點確認視窗 */
function openDeleteDishDialog(dish: DishResponse) {
  if (!dishEditMode.value || dishDeleteLoading.value || dishLoading.value) return

  selectedDeleteDish.value = dish
  dishDeleteError.value = ''
  dishDeleteVisible.value = true
}

/** 刪除餐點 */
async function handleDeleteDish() {
  if (!selectedDeleteDish.value || !dishDeleteVisible.value || dishDeleteLoading.value) return

  const dishId = selectedDeleteDish.value.dishId
  const currentRoute = router.currentRoute.value
  dishDeleteError.value = ''
  dishDeleteLoading.value = true

  try {
    await dishApi.deleteDish(dishId)
    if (router.currentRoute.value !== currentRoute) return

    // 刪除成功後直接更新餐點清單
    dishes.value = dishes.value.filter((dish) => dish.dishId !== dishId)
    dishDeleteVisible.value = false
    selectedDeleteDish.value = null
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || isGlobalError(error)) return

    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 403:
          dishDeleteError.value = '沒有權限刪除此餐點'
          return
        case 404:
          dishDeleteError.value = '找不到餐點'
          return
        case 409:
          dishDeleteError.value = '餐點資料發生衝突，無法刪除'
          return
      }
    }

    dishDeleteError.value = '刪除餐點失敗，請稍後再試'
  } finally {
    dishDeleteLoading.value = false
  }
}

/** 操作選單停用狀態 */
const menuDisabled = computed(
  () =>
    loading.value ||
    !restaurant.value ||
    editLoading.value ||
    deleteLoading.value ||
    dishLoading.value ||
    dishDeleteLoading.value ||
    deleteSuccessVisible.value ||
    editVisible.value ||
    deleteVisible.value ||
    dishVisible.value ||
    dishDeleteVisible.value ||
    showAllDishes.value ||
    successVisible.value,
)

/** 餐廳與餐點操作選單 */
const restaurantMenuItems = computed<MenuItem[]>(() => [
  {
    label: '修改餐廳',
    icon: 'pi pi-pencil',
    disabled: menuDisabled.value || !restaurantCategories.value.length,
    command: openEditRestaurantDialog,
  },
  {
    label: '刪除餐廳',
    icon: 'pi pi-trash',
    disabled: menuDisabled.value,
    command: openDeleteRestaurantDialog,
  },
  { separator: true },
  {
    label: '新增餐點',
    icon: 'pi pi-plus',
    disabled: menuDisabled.value,
    command: () => openDishDialog('create'),
  },
  {
    label: '編輯/刪除餐點',
    icon: 'pi pi-pencil',
    disabled: menuDisabled.value || dishesLoadFailed.value || !dishes.value.length,
    command: () => openAllDishesDialog(true),
  },
])

/** 取得餐廳資料，進入頁面或切換餐廳ID時重新載入 */
watch(
  () => route.params.restaurantId,
  async function loadRestaurant(id, _, onCleanup) {
    // 離開頁面或切換餐廳後，不更新舊請求的結果
    let active = true
    onCleanup(() => {
      active = false
    })

    restaurant.value = null
    restaurantCategories.value = []
    dishes.value = []
    dishesLoadFailed.value = false
    showAllDishes.value = false
    errorVisible.value = false
    editVisible.value = false
    deleteVisible.value = false
    dishVisible.value = false
    dishEditMode.value = false
    dishDeleteVisible.value = false
    selectedDeleteDish.value = null
    selectedEditDishId.value = null
    dishDeleteError.value = ''
    successVisible.value = false
    deleteSuccessVisible.value = false

    const restaurantId = Number(id)
    if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
      loading.value = false
      showError('餐廳ID不正確')
      return
    }

    loading.value = true

    try {
      // 呼叫餐廳詳細資料 API
      const response = await restaurantApi.getRestaurantById(restaurantId)
      if (!active) return

      restaurant.value = response

      // 取得餐廳所屬群組的分類資料
      try {
        const categories = await restaurantCategoryApi.getRestaurantCategories(response.groupId)
        if (!active) return

        restaurantCategories.value = categories
      } catch (error) {
        if (!active || isGlobalError(error)) return

        showError('取得餐廳分類失敗，請稍後再試')
      }

      // 取得餐廳的餐點資料
      try {
        const response = await dishApi.getDishes(restaurantId)
        if (!active) return

        dishes.value = response
      } catch (error) {
        if (!active) return

        dishesLoadFailed.value = true
        if (isGlobalError(error)) return

        showError('取得餐點資料失敗，請稍後再試')
      }
    } catch (error) {
      if (!active || isGlobalError(error)) return

      if (isAxiosError(error)) {
        switch (error.response?.status) {
          case 400:
            showError('餐廳ID不正確')
            return
          case 403:
            showError('沒有權限查看此餐廳')
            return
          case 404:
            showError('找不到餐廳')
            return
        }
      }

      showError('取得餐廳資料失敗，請稍後再試')
    } finally {
      if (active) loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <main class="restaurant-detail-page">
    <p v-if="loading" class="empty-message">餐廳資料載入中...</p>

    <article v-else-if="restaurant" class="restaurant-detail">
      <header class="restaurant-header">
        <div class="restaurant-heading">
          <span class="restaurant-category">{{ categoryName }}</span>
          <h1>{{ restaurant.restaurantName }}</h1>
          <div class="restaurant-address">
            <Icon icon="lucide:map-pin" aria-hidden="true" />
            <span>{{ restaurant.address?.trim() || '尚未填寫地址' }}</span>
          </div>
        </div>
        <div class="restaurant-actions">
          <AppButton
            type="button"
            appearance="icon-square"
            variant="beige"
            aria-label="返回上一頁"
            @click="router.back()"
          >
            <Icon icon="lucide:arrow-left" width="28" height="28" />
          </AppButton>
          <AppIconMenu :items="restaurantMenuItems" />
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
          <section class="restaurant-note" aria-labelledby="note-title">
            <h2 id="note-title" class="section-title">
              <Icon icon="lucide:notebook-pen" aria-hidden="true" />
              餐廳備註
            </h2>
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

      <div class="restaurant-content">
        <!-- 餐點清單 -->
        <AppList
          title="餐點資料"
          :item-count="dishes.length"
          bare
          class="restaurant-section"
          aria-labelledby="menu-title"
        >
          <template #header>
            <div class="section-heading">
              <h2 id="menu-title" class="section-title">
                <Icon icon="lucide:utensils" aria-hidden="true" />
                餐點資料
              </h2>
              <span class="section-caption">{{ dishes.length }} 道餐點</span>
            </div>
          </template>

          <template #default>
            <ul class="dish-list">
              <li v-for="dish in visibleDishes" :key="dish.dishId" class="dish-item">
                <span class="dish-name">{{ dish.dishName }}</span>
                <span class="dish-price"><small>NT$</small> {{ dish.price }}</span>
              </li>
            </ul>
            <AppButton
              v-if="dishes.length > dishPreviewLimit"
              class="dish-view-all"
              variant="beige"
              type="button"
              label="查看全部餐點"
              @click="openAllDishesDialog()"
            />
          </template>

          <template #empty>
            <p class="empty-message">
              {{ dishesLoadFailed ? '無法取得餐點資料' : '尚未新增餐點' }}
            </p>
          </template>
        </AppList>

        <!-- 店家資訊 -->
        <section class="restaurant-section" aria-labelledby="info-title">
          <div class="section-heading">
            <h2 id="info-title" class="section-title">
              <Icon icon="lucide:store" aria-hidden="true" />
              餐廳資訊
            </h2>
          </div>

          <table class="restaurant-table">
            <tbody>
              <tr>
                <th scope="row">餐廳名稱</th>
                <td>{{ restaurant.restaurantName }}</td>
              </tr>
              <tr>
                <th scope="row">餐廳分類</th>
                <td>{{ categoryName }}</td>
              </tr>
              <tr>
                <th scope="row">餐廳地址</th>
                <td>{{ restaurant.address?.trim() || '尚未填寫地址' }}</td>
              </tr>
              <tr>
                <th scope="row">新增時間</th>
                <td>{{ formatDateTime(restaurant.createdAt) }}</td>
              </tr>
              <tr>
                <th scope="row">更新時間</th>
                <td>{{ formatDateTime(restaurant.updatedAt) }}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </article>

    <p v-else class="empty-message">無法顯示餐廳資料</p>

    <AppDialog
      v-if="restaurant"
      v-model:visible="showAllDishes"
      type="content"
      :title="dishEditMode ? '編輯/刪除餐點' : '全部餐點'"
      :submit-label="dishEditMode ? '完成' : '關閉'"
    >
      <div class="dish-dialog-content">
        <p class="section-caption">
          {{ restaurant.restaurantName }}・共 {{ dishes.length }} 道餐點
        </p>
        <p v-if="!dishes.length" class="empty-message">尚未新增餐點</p>
        <ul v-else class="dish-list">
          <li v-for="dish in dishes" :key="dish.dishId" class="dish-item">
            <span class="dish-name">{{ dish.dishName }}</span>
            <div class="dish-item-actions">
              <span class="dish-price"><small>NT$</small> {{ dish.price }}</span>
              <template v-if="dishEditMode">
                <button
                  type="button"
                  class="dish-edit-button"
                  :aria-label="`修改${dish.dishName}`"
                  :disabled="dishLoading || dishDeleteLoading"
                  @click="openDishDialog('update', dish)"
                >
                  <Icon icon="lucide:pencil" width="20" height="20" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="dish-delete-button"
                  :aria-label="`刪除${dish.dishName}`"
                  :disabled="dishLoading || dishDeleteLoading"
                  @click="openDeleteDishDialog(dish)"
                >
                  <Icon icon="lucide:trash-2" width="20" height="20" aria-hidden="true" />
                </button>
              </template>
            </div>
          </li>
        </ul>
      </div>
    </AppDialog>

    <!-- 修改餐廳 -->
    <RestaurantFormDialog
      v-model:visible="editVisible"
      v-model:error-message="editError"
      :restaurant="restaurant"
      :categories="restaurantCategories"
      :loading="editLoading"
      @submit="handleUpdateRestaurant"
    />

    <!-- 刪除餐廳確認視窗 -->
    <AppDialog
      v-model:visible="deleteVisible"
      type="confirm"
      title="刪除餐廳"
      submit-label="確定刪除"
      :loading="deleteLoading"
      :error-message="deleteError"
      @submit="handleDeleteRestaurant"
    >
      <p>確定要刪除「{{ restaurant?.restaurantName }}」嗎？</p>
      <p>此餐廳的所有餐點及抽選紀錄也會一併刪除，且無法復原。</p>
    </AppDialog>

    <AppDialog
      v-model:visible="deleteSuccessVisible"
      type="success"
      message="餐廳已刪除成功"
      :closable="false"
      @submit="handleDeleteSuccess"
    />

    <!-- 刪除餐點確認視窗 -->
    <AppDialog
      v-model:visible="dishDeleteVisible"
      type="confirm"
      title="刪除餐點"
      submit-label="確定刪除"
      :loading="dishDeleteLoading"
      :error-message="dishDeleteError"
      @submit="handleDeleteDish"
    >
      <p>確定要刪除「{{ selectedDeleteDish?.dishName }}」嗎？</p>
      <p>刪除後將無法復原。</p>
    </AppDialog>

    <!-- 新增與修改餐點 -->
    <AppFormDialog
      v-model:visible="dishVisible"
      v-model="dishForm"
      v-model:error-message="dishError"
      :title="isEditDish ? '修改餐點' : '新增餐點'"
      :submit-label="isEditDish ? '儲存' : '新增'"
      :fields="dishFields"
      :loading="dishLoading"
      @submit="handleDishSubmit"
    />

    <AppDialog v-model:visible="successVisible" type="success" :message="successMessage" />

    <!-- 錯誤視窗 -->
    <AppDialog
      v-model:visible="errorVisible"
      type="error"
      title="發生錯誤"
      :message="errorMessage"
    />
  </main>
</template>

<style scoped>
.restaurant-detail-page,
.dish-dialog-content {
  --detail-ink: var(--deep-brown-color, #3e3028);
  --detail-muted: var(--brown-color, #776458);
  --detail-paper: var(--light-beige-color, #fffdf8);
  --detail-tint: var(--deep-beige-color, #f3ebdf);
  --detail-line: var(--deep-beige-hover-color, #ded2c2);

  color: var(--detail-ink);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  box-sizing: border-box;
}

.restaurant-detail-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.restaurant-detail-page :deep(.icon-menu-popup),
.restaurant-detail-page :deep(.p-menu-item-label),
.dish-view-all :deep(.p-button-label) {
  font-weight: var(--font-weight-semibold);
}

.restaurant-detail,
.restaurant-detail * {
  box-sizing: border-box;
}

.restaurant-detail {
  padding: clamp(20px, 4vw, 44px);
  border: 1px solid var(--detail-line);
  border-radius: 12px;
  background: var(--detail-paper);
}

/* 店名與分類 */
.restaurant-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 24px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--detail-line);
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
  border: 1px solid var(--detail-line);
  border-radius: 3px;
  background: var(--detail-tint);
  color: var(--detail-muted);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.08em;
}

.restaurant-heading h1 {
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
  color: var(--detail-muted);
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
  background: var(--detail-tint);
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
  color: var(--detail-muted);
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
  color: var(--detail-muted);
}

.restaurant-note p {
  margin: 16px 0 0;
  color: var(--detail-muted);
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
  background: var(--detail-tint);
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
  border-left: 1px solid var(--detail-line);
}

.record-date-value {
  display: block;
  margin-top: 10px;
  font-size: var(--font-size-body);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

/* 下方餐點與店家資訊 */
.restaurant-content {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  align-items: start;
  gap: clamp(20px, 3vw, 36px);
  margin-top: 40px;
}

.restaurant-section {
  min-width: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 13px;
  border-bottom: 2px solid var(--detail-muted);
}

.section-caption {
  flex-shrink: 0;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  color: var(--detail-muted);
}

/* 餐點管理 */
.dish-item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.dish-edit-button,
.dish-delete-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--detail-muted);
  font: inherit;
  cursor: pointer;
  min-width: 32px;
  min-height: 32px;
  padding: 4px;
}

.dish-delete-button {
  color: #b84747;
}

.dish-edit-button:hover:not(:disabled),
.dish-delete-button:hover:not(:disabled) {
  background: var(--detail-tint);
}

.dish-edit-button:disabled,
.dish-delete-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dish-dialog-content .dish-item {
  align-items: center;
  gap: 12px;
}

.dish-dialog-content {
  max-height: 60vh;
  overflow-y: auto;
}

/* 日式菜單：品項與價格以留白分隔 */
.dish-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.dish-item {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 4px;
  border-bottom: 1px dashed var(--detail-line);
}

.dish-name {
  min-width: 0;
  font-weight: var(--font-weight-semibold);
  overflow-wrap: anywhere;
}

.dish-price {
  flex-shrink: 0;
  font-size: var(--font-size-subtitle);
  font-weight: var(--font-weight-semibold);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.dish-price small {
  color: var(--detail-muted);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.dish-view-all {
  width: 100%;
  margin-top: 16px;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.dish-dialog-content .section-caption {
  margin: 0 0 12px;
  text-align: center;
}

.empty-message {
  padding: 8px 0;
  color: var(--detail-muted);
}

/* 店家資料：保留表格語意，移除密集外框 */
.restaurant-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  text-align: left;
  font-size: var(--font-size-body);
}

.restaurant-table th,
.restaurant-table td {
  padding: 15px 12px;
  border-bottom: 1px solid var(--detail-line);
  line-height: 1.65;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.restaurant-table th {
  width: 31%;
  color: var(--detail-muted);
  background: var(--detail-tint);
  font-weight: var(--font-weight-semibold);
}

.restaurant-table td {
  padding-left: 16px;
}

/* 平板與手機 */
@media (max-width: 820px) {
  .restaurant-overview,
  .restaurant-content {
    grid-template-columns: minmax(0, 1fr);
  }

  .restaurant-photo {
    aspect-ratio: 16 / 10;
  }

  .restaurant-content {
    gap: 32px;
    margin-top: 30px;
  }

  .restaurant-overview-content {
    padding: 0;
  }
}

@media (max-width: 480px) {
  .dish-dialog-content .dish-item-actions {
    gap: 2px;
  }

  .restaurant-detail-page {
    padding: 12px;
  }

  .restaurant-detail {
    padding: 18px 16px;
  }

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

  .restaurant-table th,
  .restaurant-table td {
    padding: 12px 9px;
  }
}
</style>
