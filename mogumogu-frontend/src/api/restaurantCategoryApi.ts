import api from '@/api/axios'
import type { RestaurantCategoryResponse } from '@/types/restaurantCategoryType'
import type { PageResponse } from '@/types/paginationType'

export const restaurantCategoryApi = {
  /** 取得指定群組的餐廳分類清單 */
  async getRestaurantCategories(groupId: number) {
    const response = await api.get<PageResponse<RestaurantCategoryResponse>>(
      `/restaurant-categories/group/${groupId}`,
      {
        params: {
          sort: 'displayOrderId,asc',
        },
      },
    )

    return response.data.data
  },
}
