import api from '@/api/axios'
import type {
  RestaurantCategoryResponse,
  RestaurantCategoryUpdateRequest,
} from '@/types/restaurantCategoryType'
import type { PageResponse } from '@/types/paginationType'

export const restaurantCategoryApi = {
  /** 取得所有餐廳分類(系統管理員) */
  async getAllRestaurantCategories() {
    const response =
      await api.get<PageResponse<RestaurantCategoryResponse>>('/restaurant-categories')

    return response.data.data
  },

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

  /** 新增目前使用者群組的分類 */
  async createRestaurantCategory(categoryName: string) {
    const response = await api.post<RestaurantCategoryResponse>(
      '/restaurant-categories/group',
      categoryName,
      {
        headers: {
          'Content-Type': 'text/plain',
        },
      },
    )

    return response.data
  },

  /** 修改餐廳分類 */
  async updateRestaurantCategory(categoryId: number, request: RestaurantCategoryUpdateRequest) {
    const response = await api.patch<RestaurantCategoryResponse>(
      `/restaurant-categories/${categoryId}`,
      request,
    )

    return response.data
  },

  /** 刪除餐廳分類 */
  async deleteRestaurantCategory(categoryId: number) {
    await api.delete(`/restaurant-categories/${categoryId}`)
  },
}
