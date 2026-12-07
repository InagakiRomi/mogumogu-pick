/** 共用分頁回傳格式 */
export interface PageResponse<T> {
  data: T[]
  page: number
  limit: number
  total: number
}