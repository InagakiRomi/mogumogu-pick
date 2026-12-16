import api from '@/api/axios'
import type { RestaurantResponse } from '@/types/restaurantType'
import type { RestaurantRandomResponse } from '@/types/restaurantRandomType'

export const restaurantRandomApi = {
  /** 抽取自己所屬群組的一間餐廳 */
  async getRandomRestaurant(categoryId?: number) {
    const response = await api.post<RestaurantRandomResponse>('/restaurants-random', null, {
      params: {
        categoryId,
      },
    })

    return response.data
  },

  /** 確認選擇餐廳並重置抽籤池 */
  async chooseRestaurant(restaurantId: number) {
    const response = await api.post<RestaurantResponse>(
      `/restaurants-random/choose/${restaurantId}`,
    )

    return response.data
  },

  /** 重置抽籤池 */
  async clearRandomPool() {
    await api.post('/restaurants-random/clear')
  },
}
