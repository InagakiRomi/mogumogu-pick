/** 餐點資料 */
export interface DishResponse {
  dishId: number
  restaurantId: number
  displayOrderId: number
  price: number
  dishName: string
}

/** 新增餐點 */
export interface DishCreateRequest {
  restaurantId: number
  price: number
  dishName: string
}

/** 修改餐點 */
export interface DishUpdateRequest {
  price?: number
  dishName?: string
  displayOrderId?: number
}
