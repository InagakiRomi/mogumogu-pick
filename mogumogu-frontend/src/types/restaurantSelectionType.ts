/** 餐廳選擇紀錄資料 */
export interface RestaurantSelectionResponse {
  selectionId: number
  groupId: number
  restaurantId: number
  restaurantName: string
  selectedAt: string | null
}
