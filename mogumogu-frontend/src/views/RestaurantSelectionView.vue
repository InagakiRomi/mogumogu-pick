<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import AppList from '@/components/common/AppList.vue'
import AppTableList from '@/components/common/AppTableList.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppButton from '@/components/common/AppButton.vue'
import { useErrorDialog, isGlobalError } from '@/composables/useErrorDialog'
import { useAuthStore } from '@/stores/authStore'
import { restaurantSelectionApi } from '@/api/restaurantSelectionApi'
import { formatDateTime } from '@/utils/dateUtils'
import type { RestaurantSelectionResponse } from '@/types/restaurantSelectionType'

const authStore = useAuthStore()
const router = useRouter()
const { errorVisible, errorMessage, showError } = useErrorDialog()

/** 餐廳選擇紀錄 */
const selections = ref<RestaurantSelectionResponse[]>([])
const loading = ref(false)

/** 分頁狀態 */
const PAGE_SIZE = 20
const page = ref(0)
const totalRecords = computed(() => selections.value.length)

/** 刪除紀錄確認視窗 */
type SelectionToDelete = Pick<RestaurantSelectionResponse, 'selectionId' | 'restaurantName'>
const selectedSelection = ref<SelectionToDelete | null>(null)
const deleteVisible = ref(false)
const deleting = ref(false)
const deleteError = ref('')

/** 餐廳選擇紀錄表格欄位 */
const selectionColumns = [
  { field: 'restaurantName', header: '餐廳名稱' },
  { field: 'selectedAt', header: '選擇時間', nowrap: true },
  { field: 'actions', header: '操作', nowrap: true },
] as const

/** 將餐廳選擇紀錄轉換成共用表格格式 */
const selectionItems = computed(() =>
  selections.value.slice(page.value * PAGE_SIZE, (page.value + 1) * PAGE_SIZE).map((selection) => ({
    id: selection.selectionId,
    selectionId: selection.selectionId,
    restaurantName: selection.restaurantName,
    selectedAt: selection.selectedAt ? formatDateTime(selection.selectedAt) : '-',
    actions: '',
  })),
)

/** 取得餐廳選擇歷史 */
async function loadSelections(targetPage = 0) {
  const groupId = authStore.accessGroupId
  if (groupId == null) {
    showError('無法取得群組資料')
    return
  }
  if (loading.value) return

  const currentRoute = router.currentRoute.value
  loading.value = true

  try {
    // API 回傳陣列，逐頁取得完整紀錄後由前端分頁
    const allSelections: RestaurantSelectionResponse[] = []
    let currentPage = 0

    while (true) {
      const data = await restaurantSelectionApi.getRestaurantSelections(
        groupId,
        currentPage,
        PAGE_SIZE,
      )

      if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

      allSelections.push(...data)
      if (data.length < PAGE_SIZE) break
      currentPage++
    }

    selections.value = allSelections
    page.value = Math.min(targetPage, Math.max(0, Math.ceil(totalRecords.value / PAGE_SIZE) - 1))
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return
    if (isGlobalError(error)) return

    showError('取得餐廳選擇歷史失敗，請稍後再試')
  } finally {
    loading.value = false
  }
}

/** 切換頁碼 */
function handlePageChange(nextPage: number) {
  if (loading.value || deleting.value) return
  page.value = nextPage
}

/** 開啟刪除確認視窗 */
function openDeleteDialog(selection: SelectionToDelete) {
  if (loading.value || deleting.value) return

  selectedSelection.value = selection
  deleteError.value = ''
  deleteVisible.value = true
}

/** 刪除餐廳選擇紀錄 */
async function handleDeleteSelection() {
  if (!selectedSelection.value || deleting.value || loading.value) return

  const selectionId = selectedSelection.value.selectionId
  const currentRoute = router.currentRoute.value
  const groupId = authStore.accessGroupId
  deleting.value = true
  deleteError.value = ''

  try {
    await restaurantSelectionApi.deleteRestaurantSelection(selectionId)
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

    selections.value = selections.value.filter((item) => item.selectionId !== selectionId)
    page.value = Math.min(page.value, Math.max(0, Math.ceil(totalRecords.value / PAGE_SIZE) - 1))
    deleteVisible.value = false
    selectedSelection.value = null
    await loadSelections(page.value)
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return
    if (isGlobalError(error)) return

    deleteError.value = '刪除選擇紀錄失敗，請稍後再試'
  } finally {
    deleting.value = false
  }
}

/** 頁面初始化 */
onMounted(() => loadSelections())
</script>

<template>
  <main class="app-list-page">
    <!-- 共用清單標題、資料狀態與分頁 -->
    <AppList
      title="餐廳選擇歷史"
      :item-count="selectionItems.length"
      :loading="loading"
      count-unit="筆紀錄"
      empty-message="目前沒有餐廳選擇紀錄"
      :page="page"
      :page-size="PAGE_SIZE"
      :total-records="totalRecords"
      @page-change="handlePageChange"
    >
      <AppTableList :items="selectionItems" :columns="selectionColumns" min-width="480px">
        <!-- 紀錄操作 -->
        <template #cell-actions="{ item }">
          <AppButton
            variant="pink"
            appearance="icon-square"
            icon="pi pi-trash"
            aria-label="刪除紀錄"
            :disabled="loading || deleting"
            @click="openDeleteDialog(item)"
          />
        </template>
      </AppTableList>
    </AppList>

    <!-- 刪除紀錄確認視窗 -->
    <AppDialog
      v-model:visible="deleteVisible"
      type="confirm"
      title="刪除選擇紀錄"
      submit-label="確定刪除"
      :loading="deleting"
      :error-message="deleteError"
      @submit="handleDeleteSelection"
    >
      <p>確定要刪除「{{ selectedSelection?.restaurantName }}」的選擇紀錄嗎？</p>
    </AppDialog>

    <!-- 錯誤視窗 -->
    <AppDialog
      v-model:visible="errorVisible"
      type="error"
      title="發生錯誤"
      :message="errorMessage"
    />
  </main>
</template>
