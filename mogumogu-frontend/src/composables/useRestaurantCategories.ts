import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { restaurantCategoryApi } from '@/api/restaurantCategoryApi'
import { isGlobalError } from '@/composables/useErrorDialog'
import type { RestaurantCategoryResponse } from '@/types/restaurantCategoryType'

/** 取得目前群組的餐廳分類 */
export function useRestaurantCategories(showError: (message: string) => void) {
  const authStore = useAuthStore()
  const router = useRouter()

  const restaurantCategories = ref<RestaurantCategoryResponse[]>([])
  const categoriesLoading = ref(false)
  const categoriesLoadFailed = ref(false)
  let latestRequestId = 0

  /** 載入餐廳分類清單 */
  async function loadRestaurantCategories(failureMessage = '取得餐廳分類失敗，請稍後再試') {
    const groupId = authStore.accessGroupId
    const currentRoute = router.currentRoute.value
    const requestId = ++latestRequestId

    if (groupId == null) {
      restaurantCategories.value = []
      categoriesLoading.value = false
      categoriesLoadFailed.value = true
      showError('無法取得群組資料')
      return
    }

    categoriesLoading.value = true

    try {
      const response = await restaurantCategoryApi.getRestaurantCategories(groupId)
      if (
        requestId !== latestRequestId ||
        router.currentRoute.value !== currentRoute ||
        authStore.accessGroupId !== groupId
      ) return

      restaurantCategories.value = response
      categoriesLoadFailed.value = false
    } catch (error) {
      if (
        requestId !== latestRequestId ||
        router.currentRoute.value !== currentRoute ||
        authStore.accessGroupId !== groupId
      ) return

      categoriesLoadFailed.value = true
      if (!isGlobalError(error)) showError(failureMessage)
    } finally {
      if (requestId === latestRequestId) categoriesLoading.value = false
    }
  }

  return {
    restaurantCategories,
    categoriesLoading,
    categoriesLoadFailed,
    loadRestaurantCategories,
  }
}
