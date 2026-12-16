import api from '@/api/axios'
import type { RestaurantSelectionResponse } from '@/types/restaurantSelectionType'
import type { PageResponse } from '@/types/paginationType'

export const restaurantSelectionApi = {
  /** 取得指定群組的餐廳選擇歷史 */
  async getRestaurantSelections(groupId: number, page = 0, size = 20) {
    const response = await api.get<PageResponse<RestaurantSelectionResponse>>(
      `/restaurant-selections/group/${groupId}`,
      { params: { page, size } },
    )

    return response.data.data
  },

  /** 刪除單筆餐廳選擇紀錄 */
  async deleteRestaurantSelection(selectionId: number) {
    await api.delete(`/restaurant-selections/${selectionId}`)
  },
}
