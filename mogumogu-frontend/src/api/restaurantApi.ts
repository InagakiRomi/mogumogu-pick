import api from '@/api/axios'
import type { RestaurantResponse } from '@/types/restaurantType'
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
}
