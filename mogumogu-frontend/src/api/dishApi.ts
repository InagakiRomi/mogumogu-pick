import api from '@/api/axios'
import type { DishResponse, DishCreateRequest, DishUpdateRequest } from '@/types/dishType'
import type { PageResponse } from '@/types/paginationType'

export const dishApi = {
  /** 取得指定餐廳的餐點清單 */
  async getDishes(restaurantId: number) {
    const dishes: DishResponse[] = []
    let page = 0

    while (true) {
      const response = await api.get<PageResponse<DishResponse>>(
        `/dishes/restaurant/${restaurantId}`,
        {
          params: {
            page,
            size: 100,
            sort: 'displayOrderId,asc',
          },
        },
      )

      const data = response.data.data
      if (data.length === 0) break

      dishes.push(...data)
      page++
    }

    return dishes
  },

  /** 新增餐點 */
  async createDish(request: DishCreateRequest) {
    const response = await api.post<DishResponse>('/dishes', request)

    return response.data
  },

  /** 修改餐點 */
  async updateDish(dishId: number, request: DishUpdateRequest) {
    const response = await api.patch<DishResponse>(`/dishes/${dishId}`, request)

    return response.data
  },

  /** 刪除餐點 */
  async deleteDish(dishId: number) {
    await api.delete(`/dishes/${dishId}`)
  },
}
