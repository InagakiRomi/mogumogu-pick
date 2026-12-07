/** 餐廳資料 */
export interface RestaurantResponse {
  restaurantId: number
  groupId: number
  categoryId: number | null
  displayOrderId: number
  selectedCount: number
  restaurantName: string
  address: string | null
  note: string | null
  imageUrl: string | null
  lastSelectedAt: string | null
  createdAt: string | null
  updatedAt: string | null
}