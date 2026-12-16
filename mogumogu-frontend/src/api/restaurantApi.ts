import api from '@/api/axios'
import type {
  RestaurantResponse,
  RestaurantCreateRequest,
  RestaurantUpdateRequest,
} from '@/types/restaurantType'
import type { PageResponse } from '@/types/paginationType'

export const restaurantApi = {
  /** 取得自己所屬群組的餐廳清單 */
  async getRestaurantsByGroupId(
    groupId: number,
    keyword?: string,
    categoryId?: number,
    page = 0,
    size = 20,
    sort = 'displayOrderId,asc',
  ) {
    const response = await api.get<PageResponse<RestaurantResponse>>(
      `/restaurants/group/${groupId}`,
      {
        params: {
          keyword,
          categoryId,
          page,
          size,
          sort,
        },
      },
    )

    return response.data
  },

  /** 依餐廳ID取得餐廳資料 */
  async getRestaurantById(restaurantId: number) {
    const response = await api.get<RestaurantResponse>(`/restaurants/${restaurantId}`)

    return response.data
  },

  /** 新增餐廳 */
  async createRestaurant(request: RestaurantCreateRequest) {
    const response = await api.post<RestaurantResponse>('/restaurants', request)

    return response.data
  },

  /** 修改餐廳 */
  async updateRestaurant(restaurantId: number, request: RestaurantUpdateRequest) {
    const response = await api.patch<RestaurantResponse>(`/restaurants/${restaurantId}`, request)

    return response.data
  },

  /** 刪除餐廳 */
  async deleteRestaurant(restaurantId: number) {
    await api.delete<void>(`/restaurants/${restaurantId}`)
  },
}
