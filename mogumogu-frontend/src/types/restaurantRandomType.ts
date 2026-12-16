import type { RestaurantResponse } from '@/types/restaurantType'

/** 餐廳抽選資料 */
export interface RestaurantRandomResponse {
  restaurant: RestaurantResponse
  total: number
  remainingCount: number
}
