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

/** 新增餐廳 */
export interface RestaurantCreateRequest {
  categoryId: number
  restaurantName: string
  address: string
  note: string
  imageUrl: string
}

/** 修改餐廳 */
export interface RestaurantUpdateRequest {
  categoryId?: number
  displayOrderId?: number
  selectedCount?: number
  restaurantName?: string
  address?: string
  note?: string
  imageUrl?: string
  lastSelectedAt?: string
}
