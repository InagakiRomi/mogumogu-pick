/** 餐廳分類資料 */
export interface RestaurantCategoryResponse {
  categoryId: number
  groupId: number
  displayOrderId: number
  categoryName: string
  createdAt: string | null
}

/** 修改餐廳分類請求 */
export interface RestaurantCategoryUpdateRequest {
  categoryName?: string
  displayOrderId?: number
}
