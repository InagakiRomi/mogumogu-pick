import api from '@/api/axios'
import type { AxiosRequestConfig } from 'axios'
import type { RestaurantMapResponse } from '@/types/restaurantMapType'

export const restaurantMapApi = {
  /** 搜尋附近餐廳 */
  async getMapRestaurants(lat = 25.0478, lon = 121.517, radius = 50) {
    const config: AxiosRequestConfig & { skipGlobalError: boolean } = {
      skipGlobalError: true,
      params: {
        lat,
        lon,
        radius,
      },
    }

    const response = await api.get<RestaurantMapResponse>('/map/nearby', config)

    return response.data
  },
}
