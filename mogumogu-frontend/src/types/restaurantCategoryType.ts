/** 餐廳分類資料 */
export interface RestaurantCategoryResponse {
  categoryId: number
  groupId: number
  displayOrderId: number
  categoryName: string
  createdAt: string | null
}