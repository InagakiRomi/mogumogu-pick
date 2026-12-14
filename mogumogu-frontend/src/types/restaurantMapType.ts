/** 地圖餐廳資料 */
export interface RestaurantMapItem {
  name: string
  latitude: number | null
  longitude: number | null
  address: string | null
}

/** 餐廳地圖Response */
export interface RestaurantMapResponse {
  restaurants: RestaurantMapItem[]
  total: number
  latitude: number | null
  longitude: number | null
}
